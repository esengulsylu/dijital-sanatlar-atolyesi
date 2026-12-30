# 3D Sanat Çarşısı dünyası (ana menü)
Kaynak dosyalar: tools/world.js (dünya, meydan, iç mekânlar), tools/avatar.js (3D karakter), tools/tex.js (prosedürel dokular)
Derlenmiş hâli: public/js/hub3d.js
Yeniden derlemek için (tools klasöründe): npm i three@0.170.0 esbuild && npx esbuild world.js --bundle --format=esm --minify --target=es2020 --outfile=../public/js/hub3d.js
