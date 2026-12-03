export type ApparelGalleryImage = {
  src: string;
  color: string;
  view: string;
};

export type ApparelGalleryCollection = {
  name: string;
  images: ApparelGalleryImage[];
};

export const apparelGallery: ApparelGalleryCollection[] = [
  {
    name: "Shorts",
    images: [
      { src: "/images/apparel/shorts/orange-front.jpg", color: "Orange", view: "Front" },
      { src: "/images/apparel/shorts/white-front.jpg", color: "White", view: "Front" },
      { src: "/images/apparel/shorts/black-front.jpg", color: "Black", view: "Front" },
      { src: "/images/apparel/shorts/grey-front.jpg", color: "Grey", view: "Front" },
    ],
  },
  {
    name: "Joggers",
    images: [
      { src: "/images/apparel/joggers/white-front.jpg", color: "White", view: "Front" },
      { src: "/images/apparel/joggers/orange-front.jpg", color: "Orange", view: "Front" },
      { src: "/images/apparel/joggers/black-front.jpg", color: "Black", view: "Front" },
      { src: "/images/apparel/joggers/grey-front.jpg", color: "Grey", view: "Front" },
    ],
  },
  {
    name: "Socks",
    images: [
      { src: "/images/apparel/socks/orange.jpg", color: "Orange", view: "Product" },
      { src: "/images/apparel/socks/white.jpg", color: "White", view: "Product" },
      { src: "/images/apparel/socks/grey.jpg", color: "Grey", view: "Product" },
      { src: "/images/apparel/socks/black.jpg", color: "Black", view: "Product" },
    ],
  },
  {
    name: "Tank tops",
    images: [
      { src: "/images/apparel/tank-tops/white-wordmark-front.jpg", color: "White", view: "Wordmark front" },
      { src: "/images/apparel/tank-tops/white-logo-front.jpg", color: "White", view: "Logo front" },
      { src: "/images/apparel/tank-tops/grey-wordmark-front.jpg", color: "Grey", view: "Wordmark front" },
      { src: "/images/apparel/tank-tops/black-wordmark-front.jpg", color: "Black", view: "Wordmark front" },
      { src: "/images/apparel/tank-tops/grey-logo-front.jpg", color: "Grey", view: "Logo front" },
      { src: "/images/apparel/tank-tops/black-logo-front.jpg", color: "Black", view: "Logo front" },
    ],
  },
  {
    name: "T-shirts",
    images: [
      { src: "/images/apparel/t-shirts/orange-logo-front.jpg", color: "Orange", view: "Logo front" },
      { src: "/images/apparel/t-shirts/white-wordmark-back.jpg", color: "White", view: "Wordmark back" },
      { src: "/images/apparel/t-shirts/white-logo-front.jpg", color: "White", view: "Logo front" },
      { src: "/images/apparel/t-shirts/orange-wordmark-back.jpg", color: "Orange", view: "Wordmark back" },
      { src: "/images/apparel/t-shirts/grey-wordmark-back.jpg", color: "Grey", view: "Wordmark back" },
      { src: "/images/apparel/t-shirts/black-wordmark-back.jpg", color: "Black", view: "Wordmark back" },
      { src: "/images/apparel/t-shirts/grey-logo-front.jpg", color: "Grey", view: "Logo front" },
      { src: "/images/apparel/t-shirts/black-logo-front.jpg", color: "Black", view: "Logo front" },
    ],
  },
  {
    name: "Hoodies",
    images: [
      { src: "/images/apparel/hoodies/orange-logo-front.jpg", color: "Orange", view: "Logo front" },
      { src: "/images/apparel/hoodies/orange-wordmark-back.jpg", color: "Orange", view: "Wordmark back" },
      { src: "/images/apparel/hoodies/white-logo-front.jpg", color: "White", view: "Logo front" },
      { src: "/images/apparel/hoodies/white-wordmark-back.jpg", color: "White", view: "Wordmark back" },
      { src: "/images/apparel/hoodies/grey-wordmark-back.jpg", color: "Grey", view: "Wordmark back" },
      { src: "/images/apparel/hoodies/black-wordmark-back.jpg", color: "Black", view: "Wordmark back" },
      { src: "/images/apparel/hoodies/black-logo-front.jpg", color: "Black", view: "Logo front" },
      { src: "/images/apparel/hoodies/grey-zip-logo-front.jpg", color: "Grey zip", view: "Logo front" },
    ],
  },
];
