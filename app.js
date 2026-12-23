const SUPABASE_URL = "https://ympjsyfyzggkoyekfjdw.supabase.co";
const SUPABASE_KEY = "sb_publishable_3LaGN7FuUJaMwFD90HMiEg_PyPCG12D";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const CATS = [["უძრავი ქონება","⌂"],["ავტომობილები","◈"],["სამუშაო","▤"],["ელექტრონიკა","▣"],["ავეჯი","▱"],["ტანსაცმელი","◇"],["მომსახურება","✳"],["ცხოველები","♧"],["სხვა","＋"]];
let photoFile = null, activeCat = "";
const $ = id => document.getElementById(id);
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&","<":"<",">":">",'"':""","'":"&#39;"}[c]));}

async function load(){
  const { data, error } = await supabase.from("listings").select("*").order("created_at", { ascending: false });
  if (error) { console.error(error); return []; }
  return data || [];
}

function setup(){
  CATS.forEach(([name, icon]) => {
    $("formCategory").add(new Option(name, name));
    $("categoryFilter").add(new Option(name, name));
    let b = document.createElement("button");
    b.className = "category-item";
    b.type = "button";
    b.innerHTML = `<span class="cat-icon">${icon}</span>${name}`;
    b.onclick = () => {
      activeCat = activeCat === name ? "" : name;
      $("categoryFilter").value = activeCat;
      render();
      if (name === "უძრავი ქონება") document.getElementById("realestate").scrollIntoView({ behavior: "smooth" });
    };
    $("categoryGrid").append(b);
  });
}

function renderCard(x){
  const date = x.created_at ? new Date(x.created_at).toLocaleDateString("ka-GE") : "";
  const photoHtml = x.photo_url ? `<img src="${x.photo_url}" alt="${esc(x.title)}">` : "⌂";
  return `<article class="listing-card"><div class="listing-photo">${photoHtml}</div><div class="listing-body"><span class="tag">${esc(x.category)}</span><h3>${esc(x.title)}</h3><div class="price">${x.price ? Number(x.price).toLocaleString("ka-GE") + " ₾" : "ფასი შეთანხმებით"}</div><div class="meta"><span>⌖ ${esc(x.location)}</span><span>${date}</span></div><p>${esc(x.description).slice(0,120)}</p><a class="phone-link" href="tel:${esc((x.phone||"").replace(/[^\d+]/g,""))}">დარეკე: ${esc(x.phone)}</a></div></article>`;
}

async function renderRealEstate(){
  const all = (await load()).filter(x => x.category === "უძრავი ქონება");
  const grid = $("realEstateGrid");
  if (!all.length) {
    grid.innerHTML = `<div class="empty-state"><strong>ჯერ უძრავი ქონების განცხადებები არ არის</strong>იყავი პირველი, ვინც დაამატებს ბინას ან სახლს.</div>`;
    return;
  }
  grid.innerHTML = all.slice(0, 6).map(renderCard).join("");
}

async function render(){
  const all = await load();
  const term = $("searchInput").value.toLowerCase().trim();
  const cat = activeCat || $("categoryFilter").value;
  const loc = $("locationFilter").value;
  const arr = all.filter(x =>
    (!term || `${x.title} ${x.description} ${x.category}`.toLowerCase().includes(term)) &&
    (!cat || x.category === cat) &&
    (!loc || x.location === loc)
  );
  $("resultCount").textContent = arr.length + " განცხადება";
  [...$("categoryGrid").children].forEach(b => b.classList.toggle("selected", b.textContent.trim() === cat));
  if (!arr.length) {
    $("listingGrid").innerHTML = `<div class="empty-state"><strong>${all.length ? "შესაბამისი განცხადება ვერ მოიძებნა" : "ჯერ განცხადებები არ არის"}</strong>იყავი პირველი, ვინც დაამატებს განცხადებას.</div>`;
  } else {
    $("listingGrid").innerHTML = arr.map(renderCard).join("");
  }
  await renderRealEstate();
}

$("photoInput").addEventListener("change", () => {
  const f = $("photoInput").files[0];
  photoFile = null;
  $("photoPreview").innerHTML = "";
  if (!f) return;
  if (!f.type.startsWith("image/")) return;
  if (f.size > 5 * 1024 * 1024) { $("formMessage").textContent = "ფოტო 5 MB-ზე პატარა უნდა იყოს."; return; }
  photoFile = f;
  const url = URL.createObjectURL(f);
  $("photoPreview").innerHTML = `<img src="${url}" alt="ფოტოს ნახვა">`;
});

$("listingForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("formMessage").textContent = "იტვირთება...";
  const d = new FormData(e.target);
  let photo_url = null;

  if (photoFile) {
    const fileName = `${Date.now()}_${photoFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { data: uploadData, error: uploadError } = await supabase.storage.from("photos").upload(fileName, photoFile);
    if (uploadError) {
      $("formMessage").textContent = "ფოტოს ატვირთვა ვერ მოხერხდა: " + uploadError.message;
      return;
    }
    const { data: urlData } = supabase.storage.from("photos").getPublicUrl(fileName);
    photo_url = urlData.publicUrl;
  }

  const listing = {
    title: d.get("title").trim(),
    category: d.get("category"),
    price: d.get("price") ? Number(d.get("price")) : null,
    description: d.get("description").trim(),
    location: d.get("location"),
    phone: d.get("phone").trim(),
    photo_url
  };

  const { error } = await supabase.from("listings").insert(listing);
  if (error) {
    $("formMessage").textContent = "შენახვა ვერ მოხერხდა: " + error.message;
    return;
  }

  e.target.reset();
  photoFile = null;
  $("photoPreview").innerHTML = "";
  $("formMessage").textContent = "განცხადება დაემატა!";
  activeCat = "";
  $("categoryFilter").value = "";
  await render();
  $("listings").scrollIntoView({ behavior: "smooth" });
});

$("searchBtn").onclick = render;
$("searchInput").oninput = render;
$("categoryFilter").onchange = () => { activeCat = ""; render(); };
$("locationFilter").onchange = render;
$("year").textContent = new Date().getFullYear();

$("seeAllRealEstate").onclick = (e) => {
  e.preventDefault();
  activeCat = "უძრავი ქონება";
  $("categoryFilter").value = "უძრავი ქონება";
  render();
  document.getElementById("listings").scrollIntoView({ behavior: "smooth" });
};

setup();
render();

$("menuToggle").onclick = () => {
  const n = document.querySelector("nav");
  n.style.display = n.style.display === "flex" ? "none" : "flex";
  n.style.position = "absolute";
  n.style.top = "65px";
  n.style.right = "10px";
  n.style.padding = "18px";
  n.style.background = "white";
  n.style.flexDirection = "column";
  n.style.boxShadow = "0 8px 25px #0002";
  n.style.borderRadius = "9px";
};
