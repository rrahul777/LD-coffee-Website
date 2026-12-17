import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { ensureSeeded } from "@/lib/seed";
import { Inquiry } from "@/models/Inquiry";
import { SiteSettings } from "@/models/SiteSettings";
import { dispatchInquiryEmails } from "@/lib/email";
import { checkRateLimit, getAuthenticatedAdmin, getClientIp } from "@/lib/security";

const createInquirySchema = z.object({
  customerName: z.string().min(2, "Your name is required.").max(120),
  customerEmail: z.string().email("Please enter a valid email address."),
  customerPhone: z.string().max(40).optional().default(""),
  companyName: z.string().max(140).optional().default(""),
  inquiryType: z
    .enum(["general", "bulk-beans", "machine-quote", "support"])
    .optional()
    .default("general"),
  productId: z.string().max(80).optional().default(""),
  productName: z.string().max(160).optional().default(""),
  selectedWeight: z.string().max(40).optional().default(""),
  selectedGrind: z.string().max(60).optional().default(""),
  quantity: z.number().int().min(1).max(10000).optional().default(1),
  message: z.string().min(5, "Please provide brief details about your inquiry.").max(2500),
});

export async function GET(request: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureSeeded();
  const status = request.nextUrl.searchParams.get("status");
  const type = request.nextUrl.searchParams.get("type");

  const filter: Record<string, string> = {};
  if (status && status !== "all") filter.status = status;
  if (type && type !== "all") filter.inquiryType = type;

  const inquiries = await Inquiry.find(filter).sort({ createdAt: -1 }).lean();
  return NextResponse.json({
    inquiries: inquiries.map((inq) => ({ ...inq, _id: String(inq._id) })),
  });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`inquiry:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many inquiries submitted. Please try again in ${limit.retryAfterSeconds}s or contact WhatsApp support.`,
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createInquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check all inquiry fields." },
      { status: 400 }
    );
  }

  await ensureSeeded();
  const settings = await SiteSettings.findOne({ key: "primary" });
  if (!settings) {
    return NextResponse.json({ error: "Site settings not initialized." }, { status: 500 });
  }

  const data = parsed.data;
  const emailResult = await dispatchInquiryEmails({
    settings,
    details: data,
  });

  const saved = await Inquiry.create({
    ...data,
    emailSentToTeam: emailResult.emailSentToTeam,
    autoReplySentToCustomer: emailResult.autoReplySentToCustomer,
    emailPreviewHtml: emailResult.previewHtml,
  });

  return NextResponse.json(
    {
      ok: true,
      inquiryId: String(saved._id),
      emailSentToTeam: emailResult.emailSentToTeam,
      autoReplySentToCustomer: emailResult.autoReplySentToCustomer,
      smtpConfigured: emailResult.smtpConfigured,
    },
    { status: 201 }
  );
}
