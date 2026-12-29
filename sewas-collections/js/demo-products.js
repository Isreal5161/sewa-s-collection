(function () {
  "use strict";
  const image = (id, width = 900, height = 1100) =>
    `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&h=${height}&q=82`;

  const demoProducts = [
    {
      id:"demo-handbag-1", name:"Crescent Signature Handbag", slug:"crescent-signature-handbag",
      category:"Bags", product_type:"Handbags", gender:"Women",
      description:"A structured statement handbag in polished leather-look finish.",
      price:68500, main_image:image("photo-1584917865442-de89df76afd3"),
      gallery_images:[], is_available:true, is_featured:true, is_new_arrival:true, is_published:true,
      sizes:["Small","Medium","Large"], colours:[
        {name:"Black",hex:"#171717",image:image("photo-1584917865442-de89df76afd3")},
        {name:"Brown",hex:"#7a4d2f",image:image("photo-1566150905458-1bf1fc113f0d")},
        {name:"Burgundy",hex:"#722f37",image:image("photo-1594223274512-ad4803739b7c")},
        {name:"Cream",hex:"#eadcc7",image:image("photo-1590874103328-eac38a683ce7")}
      ],
      variants:[{colour:"Black",size:"Medium",available:true},{colour:"Brown",size:"Small",available:true},{colour:"Burgundy",size:"Large",available:false}],
      specifications:{Material:"Premium synthetic leather",Closure:"Secure zip"}
    },
    {
      id:"demo-shoulder-1", name:"Luna Chain Shoulder Bag", slug:"luna-chain-shoulder-bag",
      category:"Bags", product_type:"Shoulder Bags", gender:"Women",
      description:"A refined shoulder bag with elegant chain detailing.",
      price:52900, main_image:image("photo-1566150905458-1bf1fc113f0d"),
      gallery_images:[], is_available:true, is_featured:false, is_new_arrival:true, is_published:true,
      sizes:["Small","Medium"], colours:[
        {name:"Brown",hex:"#70503a",image:image("photo-1566150905458-1bf1fc113f0d")},
        {name:"Black",hex:"#171717",image:image("photo-1590874103328-eac38a683ce7")},
        {name:"Beige",hex:"#c8b28b",image:image("photo-1559563458-527698bf5295")}
      ], variants:[{colour:"Brown",size:"Small",available:true},{colour:"Black",size:"Medium",available:true}], specifications:{Material:"Leather-look"}
    },
    {
      id:"demo-tote-1", name:"Metropolitan Everyday Tote", slug:"metropolitan-everyday-tote",
      category:"Bags", product_type:"Tote Bags", gender:"Unisex",
      description:"A spacious everyday tote with clean architectural lines.",
      price:74800, main_image:image("photo-1559563458-527698bf5295"),
      gallery_images:[], is_available:true, is_featured:true, is_new_arrival:false, is_published:true,
      sizes:["Medium","Large"], colours:[
        {name:"Black",hex:"#161616",image:image("photo-1559563458-527698bf5295")},
        {name:"Tan",hex:"#b68a65",image:image("photo-1594223274512-ad4803739b7c")},
        {name:"Cream",hex:"#eee0ca",image:image("photo-1590874103328-eac38a683ce7")}
      ], variants:[{colour:"Black",size:"Large",available:true},{colour:"Tan",size:"Medium",available:true}], specifications:{Interior:"Zip and slip pockets"}
    },
    {
      id:"demo-clutch-1", name:"Noir Evening Clutch", slug:"noir-evening-clutch",
      category:"Bags", product_type:"Clutch Bags", gender:"Women",
      description:"An elegant evening clutch designed for polished occasions.",
      price:38500, main_image:image("photo-1594223274512-ad4803739b7c"),
      gallery_images:[], is_available:true, is_featured:false, is_new_arrival:true, is_published:true,
      sizes:[], colours:[
        {name:"Black",hex:"#171717",image:image("photo-1594223274512-ad4803739b7c")},
        {name:"Gold",hex:"#d9ae35",image:image("photo-1590874103328-eac38a683ce7")}
      ], variants:[{colour:"Black",size:null,available:true},{colour:"Gold",size:null,available:true}], specifications:{Closure:"Magnetic"}
    },
    {
      id:"demo-wallet-1", name:"Classic Continental Wallet", slug:"classic-continental-wallet",
      category:"Purses", product_type:"Wallets", gender:"Unisex",
      description:"A slim continental wallet with organized card and note sections.",
      price:24500, main_image:image("photo-1627123424574-724758594e93"),
      gallery_images:[], is_available:true, is_featured:true, is_new_arrival:false, is_published:true,
      sizes:[], colours:[
        {name:"Black",hex:"#171717",image:image("photo-1627123424574-724758594e93")},
        {name:"Brown",hex:"#6d4b32",image:image("photo-1627123424574-724758594e93")},
        {name:"Burgundy",hex:"#702a32",image:image("photo-1627123424574-724758594e93")}
      ], variants:[{colour:"Black",size:null,available:true},{colour:"Brown",size:null,available:true}], specifications:{Slots:"8 card slots"}
    },
    {
      id:"demo-cardholder-1", name:"Minimal Card Holder", slug:"minimal-card-holder",
      category:"Accessories", product_type:"Card Holders", gender:"Unisex",
      description:"A compact card holder with a refined matte finish.",
      price:14500, main_image:image("photo-1553062407-98eeb64c6a62"),
      gallery_images:[], is_available:true, is_featured:false, is_new_arrival:true, is_published:true,
      sizes:[], colours:[
        {name:"Black",hex:"#171717",image:image("photo-1553062407-98eeb64c6a62")},
        {name:"Cognac",hex:"#9a5d35",image:image("photo-1553062407-98eeb64c6a62")}
      ], variants:[{colour:"Black",size:null,available:true},{colour:"Cognac",size:null,available:false}], specifications:{Capacity:"6 cards"}
    },
    {
      id:"demo-sneaker-1", name:"Premium Leather Sneakers", slug:"premium-leather-sneakers",
      category:"Shoes", product_type:"Sneakers", gender:"Unisex",
      description:"Low-profile premium sneakers with everyday cushioning.",
      price:82500, main_image:image("photo-1542291026-7eec264c27ff"),
      gallery_images:[], is_available:true, is_featured:true, is_new_arrival:true, is_published:true,
      sizes:["38","39","40","41","42","43","44","45"], colours:[
        {name:"Black",hex:"#171717",image:image("photo-1542291026-7eec264c27ff")},
        {name:"White",hex:"#f4f1e8",image:image("photo-1549298916-b41d501d3772")},
        {name:"Brown",hex:"#71503a",image:image("photo-1525966222134-fcfa99b8ae77")}
      ], variants:[{colour:"Black",size:"40",available:true},{colour:"Black",size:"42",available:false},{colour:"White",size:"40",available:true},{colour:"White",size:"41",available:false},{colour:"Brown",size:"43",available:true}], specifications:{Outsole:"Durable rubber"}
    },
    {
      id:"demo-loafers-1", name:"Men's Polished Loafers", slug:"mens-polished-loafers",
      category:"Shoes", product_type:"Loafers", gender:"Men",
      description:"Classic slip-on loafers with a refined formal profile.",
      price:76500, main_image:image("photo-1614252369475-531eba835eb1"),
      gallery_images:[], is_available:true, is_featured:false, is_new_arrival:false, is_published:true,
      sizes:["38","39","40","41","42","43","44","45"], colours:[
        {name:"Black",hex:"#171717",image:image("photo-1614252369475-531eba835eb1")},
        {name:"Brown",hex:"#72503a",image:image("photo-1533867617858-e7b97e060509")}
      ], variants:[{colour:"Black",size:"41",available:true},{colour:"Black",size:"42",available:true},{colour:"Brown",size:"40",available:true}], specifications:{Material:"Polished faux leather"}
    },
    {
      id:"demo-sandal-1", name:"Women's Sculptural Sandals", slug:"womens-sculptural-sandals",
      category:"Shoes", product_type:"Sandals", gender:"Women",
      description:"Elegant sculptural sandals with a comfortable block heel.",
      price:44500, main_image:image("photo-1543163521-1bf539c55dd2"),
      gallery_images:[], is_available:true, is_featured:false, is_new_arrival:true, is_published:true,
      sizes:["38","39","40","41","42","43","44"], colours:[
        {name:"Black",hex:"#171717",image:image("photo-1543163521-1bf539c55dd2")},
        {name:"Cream",hex:"#e7dbc7",image:image("photo-1562273138-f46be4ebdf33")}
      ], variants:[{colour:"Black",size:"39",available:true},{colour:"Cream",size:"40",available:false}], specifications:{Heel:"Block heel"}
    },
    {
      id:"demo-formal-1", name:"Men's Executive Formal Shoes", slug:"mens-executive-formal-shoes",
      category:"Shoes", product_type:"Formal Shoes", gender:"Men",
      description:"Sharp executive shoes for polished professional wear.",
      price:88500, main_image:image("photo-1616406432452-07bc5938759d"),
      gallery_images:[], is_available:true, is_featured:true, is_new_arrival:false, is_published:true,
      sizes:["39","40","41","42","43","44","45"], colours:[
        {name:"Black",hex:"#171717",image:image("photo-1616406432452-07bc5938759d")},
        {name:"Brown",hex:"#755139",image:image("photo-1533867617858-e7b97e060509")}
      ], variants:[{colour:"Black",size:"42",available:true},{colour:"Brown",size:"43",available:true}], specifications:{Toe:"Classic cap toe"}
    }
  ];
  window.SewaDemoProducts = {
    getAll: () => JSON.parse(JSON.stringify(demoProducts)),
    STORAGE_KEY:"sewas-demo-products"
  };
})();
