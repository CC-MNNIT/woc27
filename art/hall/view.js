// Shows one finished picture. ?picture=wide, tall, first, second or third. ?scale=2 for more pixels.

import { bannerPicture } from "./banners.js";
import { hallPicture } from "./picture.js";

const ask = new URLSearchParams(location.search);
const name = ask.get("picture") ?? "wide";
const scale = Number(ask.get("scale") ?? 1);

document.body.append(name === "wide" || name === "tall" ? hallPicture(scale, name) : bannerPicture(scale, name));
document.title = `Hall, ${name}`;
