export interface CoffeeStage {
  id: number;
  step: string;
  label: string;
  title: string;
  detail: string;
  narrative: string;
  image: string;
  imageAlt: string;
  isContainedAsset?: boolean;
}

export const COFFEE_JOURNEY_STAGES: CoffeeStage[] = [
  {
    id: 0,
    step: "01",
    label: "Origin",
    title: "Himalayan Harvest",
    detail: "High-altitude 100% Arabica green cherries hand-sorted for density.",
    narrative:
      "Our Golden Yak beans start high in the Himalayan hills of Nepal, where 100% Arabica cherries ripen slowly in mountain air. Farmers pick each cherry by hand at the right moment. Every harvest is carefully hand-sorted by density so only the finest beans go forward. Every cup and packet begins with this patient care.",
    image: "/media/journey-harvest.webp",
    imageAlt: "Hand-selecting ripe Himalayan coffee cherries at harvest",
  },
  {
    id: 1,
    step: "02",
    label: "Roast",
    title: "Precision Drum Roast",
    detail: "Balanced medium roast unlocking mild acidity & caramel sweetness.",
    narrative:
      "Green 100% Arabica beans enter the drum roaster and deepen from pale olive to a warm, rich brown. Heat is carefully guided to achieve a balanced Golden Yak medium roast. This approach brings forward mild acidity alongside a clean, smooth body. As the beans tumble, their natural aroma comes to life.",
    image: "/media/journey-roast.webp",
    imageAlt: "Precision sorting and roasting of 100% Arabica coffee beans",
  },
  {
    id: 2,
    step: "03",
    label: "Grind",
    title: "Golden Yak Packets",
    detail: "Whole bean & precision ground packets in 250g, 500g, and 1kg.",
    narrative:
      "Freshly roasted Golden Yak beans move into precision burrs calibrated for clean extraction. The grind texture is matched to how you brew, from coarse filter pours to fine espresso. Fresh grinding keeps delicate coffee oils and aroma intact right up to brew time. LD Coffee Works supplies both whole bean and fresh-ground packets.",
    image: "/media/golden-yak-beans.webp",
    imageAlt: "Golden Yak 100% Arabica roasted coffee bean packet",
    isContainedAsset: true,
  },
  {
    id: 3,
    step: "04",
    label: "Capsules",
    title: "Aluminium Capsules",
    detail: "Nitrogen-sealed 15-piece Golden Yak pods built for instant crema.",
    narrative:
      "For quick, clean cups, we seal our coffee into Golden Yak aluminium capsules. The sealed metal protects natural medium-roast aroma from air and light. Each capsule carries one balanced 100% Arabica serving with zero mess. Drop a capsule into your machine and pour a fresh cup in seconds.",
    image: "/media/golden-yak-capsules.webp",
    imageAlt: "Golden Yak Aluminium Coffee Capsules 15 pcs box",
    isContainedAsset: false,
  },
  {
    id: 4,
    step: "05",
    label: "Extract",
    title: "Commercial Brewers",
    detail: "3-in-1 capsule, ground & heavy-duty brewers for hospitality.",
    narrative:
      "Clean hot water meets compacted Golden Yak coffee under steady brewer pressure. Soluble flavor compounds, smooth body oils, and warm sweetness flow into a thick golden stream. Careful extraction is where mild acidity and smooth balance are won. Not overly bitter, and never thin or weak.",
    image: "/media/ld-multi-brew-machine.webp",
    imageAlt: "LD Multi-Brew 3-in-1 Capsule and Ground Coffee Machine",
    isContainedAsset: true,
  },
  {
    id: 5,
    step: "06",
    label: "Pour",
    title: "Signature LD Cup",
    detail: "Velvety crema consistency across hotels, offices, and homes.",
    narrative:
      "Finished 100% Arabica coffee settles softly into the white porcelain LD Coffee Works cup. Golden crema gathers gently on top while warm aromatic steam rises upward. Here is where Himalayan cultivation, medium roast craft, and precision brewing finally meet. Your first sip completes the journey.",
    image: "/media/white-cup-pour.webp",
    imageAlt: "White porcelain LD Coffee Works cup pouring golden espresso",
    isContainedAsset: false,
  },
];
