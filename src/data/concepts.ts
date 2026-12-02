/**
 * Design concepts. Not manufactured, tested, certified or for sale. Deliberately kept apart
 * from the product catalogue: no prices, cart, structured data or Merchant Center feed.
 */
export interface Concept {
  name: string;
  type: string;
  text: string;
  size: string;
  material: string;
  colour: string;
  image: string;
}

export const concepts: Concept[] = [
  {
    "name": "Almavik Sten",
    "type": "Keramisk värmefläkt i premiumutförande",
    "text": "Sten är en liten värmefläkt med samma lugn som en slät sten. Vrid på aluminiumvredet så når den varma luften dig snabbt. När du inte behöver den är den fin nog att stå framme.",
    "size": "22 × 33 × 20 cm (B × H × D)",
    "material": "Pulverlackerat stålhölje, mattsvart galler, vred i borstad aluminium",
    "colour": "Champagnebeige",
    "image": "/koncept/almavik-sten.jpg"
  },
  {
    "name": "Almavik Linje",
    "type": "Modernt konvektorelement",
    "text": "En ren linje, ett tyst rum. Linje värmer med naturlig konvektion, så ingen fläkt hörs på natten. Frontpanelen ser ut att sväva framför stommen och reglagen sitter i en smal list av mörkt glas.",
    "size": "80 × 42 × 24 cm med fötter (B × H × D)",
    "material": "Pulverlackerat stål, fötter i borstat stål, kontrollpanel i glas",
    "colour": "Varmvit",
    "image": "/koncept/almavik-linje.jpg"
  },
  {
    "name": "Almavik Våg",
    "type": "Oljefyllt element",
    "text": "Våg ger oljeelementets mjuka, jämna värme i en form du gärna har framme. Rulla den dit den behövs, ställ in veckan i appen och låt flänsarna göra resten.",
    "size": "61 × 65 × 24 cm (B × H × D)",
    "material": "Pulverlackerade stålflänsar, handtag och hjul i borstat stål",
    "colour": "Mattsvart",
    "image": "/koncept/almavik-vag.jpg"
  },
  {
    "name": "Almavik Puls",
    "type": "Smart element med Wi-Fi",
    "text": "En skiva svart glas som vet när rummet ska vara varmt. Ställ in veckan, följ timpriset på el och se vad varje rum förbrukar. När inget kräver din uppmärksamhet slocknar displayen.",
    "size": "90 × 50 × 24 cm med fötter (B × H × D)",
    "material": "Härdat svart glas, stålstomme, fötter i borstat stål",
    "colour": "Mattsvart och svart glas",
    "image": "/koncept/almavik-puls.jpg"
  },
  {
    "name": "Almavik Sol",
    "type": "Infraröd värmepanel",
    "text": "Sol ger skön strålningsvärme från en panel som är drygt två centimeter tunn. Den tar ingen golvyta och är tyst. Den lilla runda termostaten sätter du där du känner kylan.",
    "size": "100 × 60 × 2,2 cm, bygger cirka 5 cm från väggen",
    "material": "Pulverlackerad aluminiumfront, ram i borstad aluminium",
    "colour": "Varmvit",
    "image": "/koncept/almavik-sol.jpg"
  },
  {
    "name": "Almavik Fjäll",
    "type": "Väggmonterat element",
    "text": "De flesta väggelement försöker försvinna. Fjäll ger dig något att titta på. Den räfflade champagnefärgade fronten fångar ljuset som en bergssida, medan tyst konvektion håller rummet jämnvarmt.",
    "size": "70 × 40 × 9 cm (B × H × D)",
    "material": "Räfflad pulverlackerad stålfront, list i borstat stål",
    "colour": "Champagnebeige",
    "image": "/koncept/almavik-fjall.jpg"
  },
  {
    "name": "Almavik Bär",
    "type": "Bärbar värmare i premiumutförande",
    "text": "Lyft Bär som en lykta och ta med den dit du sitter. Varm luft strömmar ut åt alla håll genom borstat stål, och en närvarosensor pausar värmen när alla har lämnat rummet.",
    "size": "Ø 22 × 43 cm med handtag",
    "material": "Perforerat borstat stål, mattsvart stomme, champagnefärgat aluminiumhandtag",
    "colour": "Borstat silver",
    "image": "/koncept/almavik-bar.jpg"
  },
  {
    "name": "Almavik Måne",
    "type": "Designvärmare",
    "text": "Måne är en måne för mörka eftermiddagar. Ställ den vid fåtöljen och känn tyst, riktad värme från en skiva inramad i champagnefärgad metall. I juni kan den bara stå där och vara vacker.",
    "size": "Skiva Ø 56 cm, höjd 68 cm, fot Ø 30 cm",
    "material": "Belagd aluminiumskiva, champagneanodiserad ring och stativ",
    "colour": "Varmvit och champagne",
    "image": "/koncept/almavik-mane.jpg"
  },
  {
    "name": "Almavik Kärna",
    "type": "Smart element med avancerad styrning",
    "text": "Kärna håller värmen i en keramisk kärna och avger den jämnt genom borstad aluminium. Den lär sig hur lång tid rummet tar att värma upp, märker ett öppet fönster och visar vad den förbrukar.",
    "size": "74 × 58 × 24 cm med fötter (B × H × D)",
    "material": "Sektioner i borstad aluminium, mattsvart kontrollenhet",
    "colour": "Borstat silver",
    "image": "/koncept/almavik-karna.jpg"
  },
  {
    "name": "Almavik Torn",
    "type": "Modern tornvärmare",
    "text": "Torn är högt och tar lite golvyta. Lameller i stål sprider varm luft långsamt från sida till sida, så att hela rummet känner av den. På sommaren kan du använda enbart fläkten.",
    "size": "19 × 92 × 18 cm (B × H × D), fot Ø 28 cm",
    "material": "Mattsvart stomme, lameller i borstat stål, champagnefärgad fot",
    "colour": "Mattsvart",
    "image": "/koncept/almavik-torn.jpg"
  }
];
