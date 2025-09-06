import React from "react";

const adImages = [
  "https://avatars.mds.yandex.net/get-adfox-content/2804317/250711_adfox_3374906_15129289.0b4828bd455d963ec2a4708825508e4e.png/optimize.webp",
  "https://avatars.mds.yandex.net/get-adfox-content/2774030/250711_adfox_3374906_15129298.9bd20ad1389ec2bb13a0d0b974e69d77.jpg/optimize.webp",
  "https://avatars.mds.yandex.net/get-adfox-content/2367573/250530_adfox_3346639_15008704.048d78a68200252b4df34b92ac246b87.jpg/optimize.webp",
  "https://avatars.mds.yandex.net/get-adfox-content/2765366/250722_adfox_3379134_15147685.bdb3a5f762d166ebe28d15446d04c963.png/optimize.webp",
  
];  

const AdsSidebar = () => {
  return (
    <aside className="hidden lg:flex flex-col w-59 pr-1.5 space-y-6">
      {adImages.map((src, idx) => (
        <div key={idx} className="rounded-lg overflow-hidden shadow-md border">
          <img
            src={src}
            alt={`Ad ${idx + 1}`}
            className="w-full h-auto object-cover"
          />
        </div>
      ))}
    </aside>
  );
};

export default AdsSidebar;
