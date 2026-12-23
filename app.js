const CATS=[["უძრავი ქონება","⌂"],["ავტომობილები","◈"],["სამუშაო","▤"],["ელექტრონიკა","▣"],["ავეჯი","▱"],["ტანსაცმელი","◇"],["მომსახურება","✳"],["ცხოველები","♧"],["სხვა","＋"]];
const KEY="ki_combined_listings_v2";let photoData="",activeCat="";
const $=id=>document.getElementById(id);
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&","<":"<",">":">",'"':""","'":"&#39;"}[c]));}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch{return[]}}

function setup(){
  CATS.forEach(([name,icon])=>{ 
    $("formCategory").add(new Option(name,name));
    $("categoryFilter").add(new Option(name,name));
    let b=document.createElement("button");
    b.className="category-item";
    b.type="button";
    b.innerHTML=`<span class="cat-icon">${icon}</span>${name}`;
    b.onclick=()=>{
      activeCat=activeCat===name?"":name;
      $("categoryFilter").value=activeCat;
      render();
      if(name==="უძრავი ქონება") document.getElementById("realestate").scrollIntoView({behavior:"smooth"});
    };
    $("categoryGrid").append(b);
  });
}

function renderCard(x){
  return `<article class="listing-card"><div class="listing-photo">${x.photo?`<img src="${x.photo}" alt="${esc(x.title)}">`:"⌂"}</div><div class="listing-body"><span class="tag">${esc(x.category)}</span><h3>${esc(x.title)}</h3><div class="price">${x.price?Number(x.price).toLocaleString("ka-GE")+" ₾":"ფასი შეთანხმებით"}</div><div class="meta"><span>⌖ ${esc(x.location)}</span><span>${esc(x.date)}</span></div><p>${esc(x.description).slice(0,120)}</p><a class="phone-link" href="tel:${esc(x.phone.replace(/[^\d+]/g,""))}">დარეკე: ${esc(x.phone)}</a></div></article>`;
}

function renderRealEstate(){
  let all = load().filter(x => x.category === "უძრავი ქონება");
  let grid = $("realEstateGrid");
  if(!all.length){
    grid.innerHTML = `<div class="empty-state"><strong>ჯერ უძრავი ქონების განცხადებები არ არის</strong>იყავი პირველი, ვინც დაამატებს ბინას ან სახლს.</div>`;
    return;
  }
  // ბოლო 6 განცხადება
  grid.innerHTML = all.slice().reverse().slice(0,6).map(renderCard).join("");
}

function render(){
  let all=load(),term=$("searchInput").value.toLowerCase().trim(),cat=activeCat||$("categoryFilter").value,loc=$("locationFilter").value;
  let arr=all.filter(x=>(!term||`${x.title} ${x.description} ${x.category}`.toLowerCase().includes(term))&&(!cat||x.category===cat)&&(!loc||x.location===loc));
  $("resultCount").textContent=arr.length+" განცხადება";
  [...$("categoryGrid").children].forEach(b=>b.classList.toggle("selected",b.textContent.trim()===cat));
  if(!arr.length){
    $("listingGrid").innerHTML=`<div class="empty-state"><strong>${all.length?"შესაბამისი განცხადება ვერ მოიძებნა":"ჯერ განცხადებები არ არის"}</strong>იყავი პირველი, ვინც დაამატებს განცხადებას.</div>`;
  } else {
    $("listingGrid").innerHTML=arr.slice().reverse().map(renderCard).join("");
  }
  renderRealEstate(); // ყოველთვის განაახლე უძრავი ქონების განყოფილება
}

$("photoInput").addEventListener("change",()=>{
  let f=$("photoInput").files[0];photoData="";$("photoPreview").innerHTML="";
  if(!f)return;
  if(!f.type.startsWith("image/"))return;
  if(f.size>900*1024){$("formMessage").textContent="ფოტო 900 KB-ზე პატარა უნდა იყოს.";return}
  let r=new FileReader();
  r.onload=()=>{photoData=r.result;$("photoPreview").innerHTML=`<img src="${photoData}" alt="ფოტოს ნახვა">`};
  r.readAsDataURL(f);
});

$("listingForm").addEventListener("submit",e=>{
  e.preventDefault();
  let d=new FormData(e.target);
  let x={title:d.get("title").trim(),category:d.get("category"),price:d.get("price"),description:d.get("description").trim(),location:d.get("location"),phone:d.get("phone").trim(),photo:photoData,date:new Date().toLocaleDateString("ka-GE")};
  try{
    let a=load();a.push(x);localStorage.setItem(KEY,JSON.stringify(a));
  }catch{
    $("formMessage").textContent="შენახვა ვერ მოხერხდა. სცადე ფოტოს გარეშე.";return;
  }
  e.target.reset();photoData="";$("photoPreview").innerHTML="";
  $("formMessage").textContent="დაემატა ამ ბრაუზერში. საჯაროდ გამოსაჩენად საჭიროა საერთო მონაცემთა ბაზა.";
  activeCat="";$("categoryFilter").value="";
  render();
  $("listings").scrollIntoView({behavior:"smooth"});
});

$("searchBtn").onclick=render;
$("searchInput").oninput=render;
$("categoryFilter").onchange=()=>{activeCat="";render()};
$("locationFilter").onchange=render;
$("year").textContent=new Date().getFullYear();

// "ყველა უძრავი ქონება" ღილაკი
$("seeAllRealEstate").onclick = (e) => {
  e.preventDefault();
  activeCat = "უძრავი ქონება";
  $("categoryFilter").value = "უძრავი ქონება";
  render();
  document.getElementById("listings").scrollIntoView({behavior:"smooth"});
};

setup();
render();

$("menuToggle").onclick=()=>{
  let n=document.querySelector("nav");
  n.style.display=n.style.display==="flex"?"none":"flex";
  n.style.position="absolute";n.style.top="65px";n.style.right="10px";
  n.style.padding="18px";n.style.background="white";n.style.flexDirection="column";
  n.style.boxShadow="0 8px 25px #0002";n.style.borderRadius="9px";
};
