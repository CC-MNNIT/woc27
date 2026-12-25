// Shows every piece of the owl post, or one with ?picture=owl. ?scale=2 for more pixels.

import { names, postPicture } from "./post.js";

const ask = new URLSearchParams(location.search);
const scale = Number(ask.get("scale") ?? 1);
for (const name of ask.has("picture") ? [ask.get("picture")] : names) document.body.append(postPicture(scale, name));
