

import Aad from "../assets/images/Aad.webp";
import Aesthetic from "../assets/images/Aesthetic.webp";
import Bajuband from "../assets/images/bajuband.webp";
import Bracelet from "../assets/images/bracelet.webp";
import Bracelet2 from "../assets/images/bracelet2.webp";
import chain from "../assets/images/chain.webp"
import chainbig from "../assets/images/onegramchain.webp"
import coper from "../assets/images/coper.webp"
import Hansli from "../assets/images/hansli.webp"
import Imported from "../assets/images/imported.webp"
import patta from "../assets/images/patta.webp"
import jodha from "../assets/images/jodha.webp"
import jumki from "../assets/images/jumki.webp"
import kada from "../assets/images/kada.webp"

export interface Category {
  id: number;
  name: string;
  image: string;
}

export const categories: Category[] = [
  { id: 1, name: "Aad", image: Aad },
  { id: 2, name: "Aesthetic Jewellery", image: Aesthetic },
  { id: 3, name: "Bajuband", image: Bajuband },
  { id: 4, name: "Bracelet Micro Polish", image: Bracelet },
  { id: 5, name: "Bracelet One Gram", image: Bracelet2 },
  { id: 6, name: "Chain Micro polish", image: chain },
  { id: 7, name: "Chain One Gram", image: chainbig },
  { id: 8, name: "Copper Jewelry", image: coper },
  { id: 9, name: "Hansli", image: Hansli },
  { id: 10, name: "IMPORTED JEWELLERY", image: Imported },
  { id: 11, name: "Jhela Patta( with chain)", image: patta },
  { id: 12, name: "Jodha Har", image: jodha },
  { id: 13, name: "Jumki", image: jumki },
  
  { id: 15, name: "KADA (Kangan)", image: kada },
];