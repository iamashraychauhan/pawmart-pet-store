// Unsplash photo helper — free to use under the Unsplash License
export const unsplash = (id, w = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const PETS = [
  {
    key: 'Dog', label: 'Dogs', color: '#FFC93C', soft: '#FFF3CF',
    photo: '1596492784531-6e6eb5ea9993', alt: 'Fluffy white Samoyed on a pink background',
    line: 'Good food for very good dogs.',
    sub: 'Kibble, chews, harnesses and beds for every size of pup, from first walk to golden years.',
  },
  {
    key: 'Cat', label: 'Cats', color: '#FF8FB8', soft: '#FFE6EF',
    photo: '1533738363-b7f9aef128ce', alt: 'Russian blue cat wearing yellow sunglasses',
    line: 'Treats for the cat who runs your house.',
    sub: 'Gravy pouches, scratch towers and catnip toys, all approved by the boss.',
  },
  {
    key: 'Bird', label: 'Birds', color: '#7FE0B9', soft: '#DFF8EE',
    photo: '1616902509409-a624c4f31a56', alt: 'Colourful parrot',
    line: 'Seeds, swings and roomy cages.',
    sub: 'Everything your budgie, cockatiel or parrot needs to stay busy and chirpy.',
  },
  {
    key: 'Fish', label: 'Fish', color: '#8DB8FF', soft: '#E4EDFF',
    photo: '1497671954146-59a89ff626ff', alt: 'Red fish swimming underwater',
    line: 'A happier tank starts here.',
    sub: 'Flakes, conditioners and starter kits for clear water and bright colours.',
  },
  {
    key: 'Small Pet', label: 'Small pets', color: '#C9B3FF', soft: '#F0EAFF',
    photo: '1425082661705-1834bfd09dca', alt: 'Brown hamster',
    line: 'Big comforts for little paws.',
    sub: 'Hay, wheels and cosy hideouts for hamsters, rabbits and guinea pigs.',
  },
];

export const petByKey = Object.fromEntries(PETS.map((p) => [p.key, p]));

export const CATEGORY_TILES = [
  { key: 'Food', photo: '1714068691210-073dc52c6c1d', note: 'Kibble, wet food and seed mixes' },
  { key: 'Toys', photo: '1627323721367-94128c3fa0f7', note: 'Chew it, fetch it, chase it' },
  { key: 'Treats', photo: '1568640347023-a616a30bc3bd', note: 'Rewards and dental chews' },
  { key: 'Beds & Housing', photo: '1757400118231-d1fd5cf83537', note: 'Beds, cages, tanks and huts' },
  { key: 'Grooming', photo: '1781336541742-497caa97663f', note: 'Shampoos and brushes' },
  { key: 'Accessories', photo: '1518020382113-a7e8fc38eac9', note: 'Harnesses, litter and more' },
  { key: 'Health', photo: '1537151625747-768eb6cf92b2', note: 'Tick, flea and water care' },
];

export const BANNER_PHOTO = '1530281700549-e82e7bf110d6'; // dog running on a beach
