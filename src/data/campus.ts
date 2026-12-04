// The drone photo is the map. Shapes follow the marked aerial: building and
// zone outlines, brown dots as entrances, blue ovals as handicap, red ovals
// as guest bays, and the green oval in personale as the chargers.
// Names and rules come from the lettered parking sheet.

export type Point = [number, number];

export type Kind = "bygning" | "parkering" | "indgang";

export type Place = {
  id: string;
  kind: Kind;
  title: string;
  detail: string;
  shape: Point[];
  tint?: string;
  mark?: string;
};

export const PHOTO = { src: `${import.meta.env.BASE_URL}campus.jpg`, width: 1024, height: 575 };

const guest = "Gæsteparkering. Maks. 2 timer. Husk p-skiven.";
const registered = "Parkering registreres ved nærmeste indgang via vores tablet.";

export const PLACES: Place[] = [
  {
    id: "groen",
    kind: "parkering",
    title: "Parkering - Grøn zone",
    detail: registered,
    tint: "rgba(32, 140, 70, 0.38)",
    mark: "Parkering - Grøn zone",
    shape: [
      [0.037, 0.645],
      [0.102, 0.461],
      [0.501, 0.48],
      [0.502, 0.642],
    ],
  },
  {
    id: "blaa",
    kind: "parkering",
    title: "Parkering - Blå zone",
    detail: registered,
    tint: "rgba(20, 90, 190, 0.38)",
    mark: "Parkering - Blå zone",
    shape: [
      [0.805, 0.487],
      [0.849, 0.477],
      [0.929, 0.501],
      [0.998, 0.694],
      [0.856, 0.697],
      [0.817, 0.616],
    ],
  },
  {
    id: "orange",
    kind: "parkering",
    title: "Parkering - Orange zone",
    detail: registered,
    tint: "rgba(210, 120, 20, 0.42)",
    mark: "Parkering - Orange zone",
    shape: [
      [0.66, 0.13],
      [0.74, 0.11],
      [0.84, 0.24],
      [0.78, 0.27],
      [0.68, 0.19],
    ],
  },
  {
    id: "personale",
    kind: "parkering",
    title: "Parkering - Personale",
    detail: "Personaleparkering.",
    tint: "rgba(255, 252, 247, 0.42)",
    mark: "Parkering - Personale",
    shape: [
      [0.508, 0.488],
      [0.7, 0.472],
      [0.72, 0.6],
      [0.655, 0.645],
      [0.505, 0.635],
    ],
  },
  {
    id: "gaest-groen",
    kind: "parkering",
    title: "Parkering - Gæst",
    detail: guest,
    tint: "rgba(32, 140, 70, 0.5)",
    mark: "Parkering - Gæst",
    shape: [
      [0.258, 0.466],
      [0.266, 0.452],
      [0.312, 0.452],
      [0.319, 0.461],
      [0.319, 0.475],
      [0.311, 0.489],
      [0.266, 0.489],
    ],
  },
  {
    id: "gaest-personale",
    kind: "parkering",
    title: "Parkering - Gæst",
    detail: guest,
    tint: "rgba(32, 140, 70, 0.5)",
    mark: "Parkering - Gæst",
    shape: [
      [0.512, 0.471],
      [0.518, 0.459],
      [0.567, 0.459],
      [0.573, 0.482],
      [0.566, 0.492],
      [0.519, 0.494],
    ],
  },
  {
    id: "gaest-blaa",
    kind: "parkering",
    title: "Parkering - Gæst",
    detail: guest,
    tint: "rgba(20, 90, 190, 0.5)",
    mark: "Parkering - Gæst",
    shape: [
      [0.873, 0.482],
      [0.883, 0.471],
      [0.917, 0.466],
      [0.927, 0.468],
      [0.933, 0.48],
      [0.929, 0.499],
      [0.907, 0.506],
      [0.88, 0.506],
      [0.874, 0.497],
    ],
  },
  {
    id: "hc-groen",
    kind: "parkering",
    title: "Handicap ved grøn zone",
    detail: "Reserveret handicapparkering.",
    tint: "rgba(9, 54, 157, 0.45)",
    mark: "Handicap",
    shape: [
      [0.02, 0.7],
      [0.21, 0.7],
      [0.22, 0.77],
      [0.01, 0.78],
    ],
  },
  {
    id: "hc-personale",
    kind: "parkering",
    title: "Handicap ved personale",
    detail: "Reserveret handicapparkering.",
    tint: "rgba(9, 54, 157, 0.45)",
    mark: "Handicap",
    shape: [
      [0.464, 0.496],
      [0.513, 0.496],
      [0.513, 0.532],
      [0.464, 0.532],
    ],
  },
  {
    id: "hc-blaa",
    kind: "parkering",
    title: "Handicap ved blå zone",
    detail: "Reserveret handicapparkering.",
    tint: "rgba(9, 54, 157, 0.45)",
    mark: "Handicap",
    shape: [
      [0.812, 0.478],
      [0.86, 0.478],
      [0.86, 0.537],
      [0.812, 0.537],
    ],
  },
  {
    id: "lad",
    kind: "parkering",
    title: "Ladestandere",
    detail: "Kun el- og hybridbiler under opladning. Maks. 2 timer. Husk p-skiven.",
    tint: "rgba(12, 90, 50, 0.5)",
    mark: "Ladestander",
    shape: [
      [0.655, 0.619],
      [0.668, 0.595],
      [0.699, 0.602],
      [0.706, 0.612],
      [0.705, 0.63],
      [0.695, 0.638],
      [0.66, 0.635],
    ],
  },
  {
    id: "bus",
    kind: "parkering",
    title: "Busstoppested",
    detail: "Busstoppested ved Campusbuen.",
    tint: "rgba(214, 168, 24, 0.55)",
    mark: "Bus",
    shape: [
      [0.83, 0.751],
      [0.913, 0.746],
      [0.923, 0.812],
      [0.838, 0.812],
    ],
  },
  {
    id: "J",
    kind: "bygning",
    title: "Bygning J",
    detail: "",
    mark: "Bygning J",
    shape: [
      [0.133, 0.362],
      [0.204, 0.289],
      [0.399, 0.369],
      [0.386, 0.412],
      [0.205, 0.414],
      [0.14, 0.41],
    ],
  },
  {
    id: "B",
    kind: "bygning",
    title: "Bygning B",
    detail: "",
    mark: "Bygning B",
    shape: [
      [0.287, 0.271],
      [0.329, 0.23],
      [0.511, 0.299],
      [0.506, 0.323],
      [0.406, 0.323],
      [0.292, 0.297],
    ],
  },
  {
    id: "I",
    kind: "bygning",
    title: "Bygning I",
    detail: "",
    mark: "Bygning I",
    shape: [
      [0.521, 0.24],
      [0.559, 0.184],
      [0.611, 0.212],
      [0.543, 0.259],
    ],
  },
  {
    id: "A",
    kind: "bygning",
    title: "Bygning A",
    detail: "",
    mark: "Bygning A",
    shape: [
      [0.424, 0.41],
      [0.43, 0.343],
      [0.604, 0.237],
      [0.626, 0.25],
      [0.688, 0.39],
      [0.687, 0.44],
      [0.424, 0.44],
    ],
  },
  {
    id: "H",
    kind: "bygning",
    title: "Bygning H",
    detail: "",
    mark: "Bygning H",
    shape: [
      [0.703, 0.287],
      [0.797, 0.282],
      [0.817, 0.322],
      [0.704, 0.336],
    ],
  },
  {
    id: "C",
    kind: "bygning",
    title: "Bygning C",
    detail: "",
    mark: "Bygning C",
    shape: [
      [0.694, 0.357],
      [0.75, 0.35],
      [0.823, 0.551],
      [0.815, 0.628],
      [0.752, 0.63],
    ],
  },
  {
    id: "F",
    kind: "bygning",
    title: "Bygning F",
    detail: "",
    mark: "Bygning F",
    shape: [
      [0.892, 0.376],
      [0.93, 0.357],
      [0.999, 0.478],
      [0.997, 0.532],
      [0.959, 0.534],
    ],
  },
  {
    id: "ind-j",
    kind: "indgang",
    title: "Indgang, 22B",
    detail: "HF/VUC Roskilde, Køge, Greve. Uddannelsesvej 22B.",
    mark: "Indgang, 22B",
    shape: [
      [0.225, 0.4],
      [0.253, 0.4],
      [0.253, 0.438],
      [0.225, 0.438],
    ],
  },
  {
    id: "ind-a",
    kind: "indgang",
    title: "Indgang, 20",
    detail: "Køge Handelsskole. Uddannelsesvej 20.",
    mark: "Indgang, 20",
    shape: [
      [0.463, 0.422],
      [0.491, 0.422],
      [0.491, 0.46],
      [0.463, 0.46],
    ],
  },
  {
    id: "ind-f",
    kind: "indgang",
    title: "Indgang, 21 og 23",
    detail: "Køge Handelsskole. Campusbuen 21 og 23.",
    mark: "Indgang, 21 og 23",
    shape: [
      [0.78, 0.405],
      [0.808, 0.405],
      [0.808, 0.443],
      [0.78, 0.443],
    ],
  },
];
