INSERT INTO settings(k,v) VALUES('whatsapp','201000000000'),('phone','+20 100 000 0000'),('address','مصر'),('hero_ar','ساعات وتابلوهات تحكي الأناقة'),('hero_en','Clocks & art that tell elegance'),('about_ar','مصنع عثمان متخصص في صناعة ساعات الحائط والتابلوهات بخامات مختارة وتصميمات حصرية.'),('about_en','Etman crafts wall clocks and art pieces from selected materials with exclusive designs.');
INSERT INTO categories(name_ar,name_en,type) VALUES('كلاسيك','Classic','clock'),('مودرن','Modern','clock'),('ملكي','Royal','clock'),('تجريدي','Abstract','painting'),('خط عربي','Calligraphy','painting'),('طبيعة','Nature','painting');
INSERT INTO products(name_ar,name_en,desc_ar,desc_en,sizes,materials,category_id,type,featured) VALUES
('ساعة الإمبراطور','Emperor Clock','ساعة حائط كلاسيكية بإطار ذهبي.','Classic gold-framed wall clock.','60 سم','خشب MDF + ذهبي',1,'clock',1),
('ساعة الهلال','Crescent Clock','تصميم مودرن بخطوط ناعمة.','Modern soft-line design.','50 سم','معدن',2,'clock',1),
('ساعة التاج','Crown Clock','ساعة ملكية فاخرة.','Luxurious royal clock.','70 سم','خشب + أكريليك',3,'clock',1),
('ساعة الصحراء','Desert Clock','ألوان رملية دافئة.','Warm sandy tones.','55 سم','خشب',2,'clock',0),
('ساعة اللؤلؤ','Pearl Clock','ساعة بلمسات لؤلؤية.','Pearl accent clock.','45 سم','أكريليك',1,'clock',0),
('ساعة الفجر','Dawn Clock','تدرجات ذهبية هادئة.','Calm golden gradients.','60 سم','معدن',3,'clock',0),
('تابلوه الذهب','Gold Abstract','تجريد بلمسات ذهبية.','Abstract with gold accents.','80×60 سم','كانفاس',4,'painting',1),
('تابلوه بسم الله','Bismillah','خط عربي مذهب.','Gilded Arabic calligraphy.','70×50 سم','كانفاس',5,'painting',1),
('تابلوه الغابة','Forest','مشهد طبيعي هادئ.','Serene nature scene.','90×60 سم','كانفاس',6,'painting',0),
('تابلوه الأمواج','Waves','أمواج تجريدية.','Abstract waves.','80×80 سم','كانفاس',4,'painting',0),
('تابلوه آية الكرسي','Ayat Al-Kursi','خط ثلث فاخر.','Premium Thuluth calligraphy.','100×70 سم','كانفاس',5,'painting',0),
('تابلوه الجبل','Mountain','جبال عند الغروب.','Mountains at sunset.','90×60 سم','كانفاس',6,'painting',0);
