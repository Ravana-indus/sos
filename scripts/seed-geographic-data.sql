-- Seed script for Sri Lankan geographic data
-- Structure: Districts → DS Divisions → GS Divisions (with "All" as default)

-- Insert Districts (all 25 districts)
INSERT INTO districts (code, name_en, name_si, name_ta) VALUES
('COL', 'Colombo', 'කොළඹ', 'கொழும்பு'),
('GAM', 'Gampaha', 'ගම්පහ', 'கம்பஹா'),
('KAL', 'Kalutara', 'කළුතර', 'களுத்துறை'),
('KAN', 'Kandy', 'මහනුවර', 'கண்டி'),
('MAT', 'Matale', 'මාතලේ', 'மாத்தளை'),
('NUE', 'Nuwara Eliya', 'නුවරඑළිය', 'நுவரெலியா'),
('GAL', 'Galle', 'ගාල්ල', 'காலி'),
('MAT2', 'Matara', 'මාතර', 'மாத்தறை'),
('HAM', 'Hambantota', 'හම්බන්තොට', 'அம்பாந்தோட்டை'),
('JAF', 'Jaffna', 'යාපනය', 'யாழ்ப்பாணம்'),
('KIL', 'Kilinochchi', 'කිලිනොච්චිය', 'கிளிநொச்சி'),
('MAN', 'Mannar', 'මන්නාරම', 'மன்னார்'),
('VAV', 'Vavuniya', 'වවුනියාව', 'வவுனியா'),
('MUL', 'Mullaitivu', 'මුලතිව්', 'முல்லைத்தீவு'),
('BAT', 'Batticaloa', 'මඩකලපුව', 'மட்டக்களப்பு'),
('AMP', 'Ampara', 'අම්පාර', 'அம்பாறை'),
('TRI', 'Trincomalee', 'ත්‍රිකුණාමලය', 'திருகோணமலை'),
('KUR', 'Kurunegala', 'කුරුණෑගල', 'குருநாகல்'),
('PUT', 'Puttalam', 'පුත්තලම', 'புத்தளம'),
('ANU', 'Anuradhapura', 'අනුරාධපුරය', 'அனுராதபுரம்'),
('POL', 'Polonnaruwa', 'පොළොන්නරුව', 'பொலன்னறுவை'),
('BAD', 'Badulla', 'බදුල්ල', 'பதுளை'),
('MON', 'Monaragala', 'මොණරාගල', 'மொனராகலை'),
('RAT', 'Ratnapura', 'රත්නපුර', 'இரத்தினபுரி'),
('KEG', 'Kegalle', 'කෑගල්ල', 'கேகாலை')
ON CONFLICT (code) DO NOTHING;


-- DS Divisions for Colombo District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-01', 'Colombo', 'කොළඹ', 'கொழும்பு' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-02', 'Thimbirigasyaya', 'තිඹිරිගස්යාය', 'திம்பிரிகஸ்யாய' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-03', 'Kolonnawa', 'කොළොන්නාව', 'கொலன்னாவ' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-04', 'Kaduwela', 'කඩුවෙල', 'கடுவெல' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-05', 'Homagama', 'හෝමාගම', 'ஹோமாகம' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-06', 'Seethawaka', 'සීතාවක', 'சீதாவக' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-07', 'Padukka', 'පාදුක්ක', 'பாதுக்க' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-08', 'Maharagama', 'මහරගම', 'மஹரகம' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-09', 'Sri Jayawardenepura Kotte', 'ශ්‍රී ජයවර්ධනපුර කෝට්ටේ', 'ஸ்ரீ ஜயவர்த்தனபுர கோட்டே' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-10', 'Dehiwala', 'දෙහිවල', 'தெஹிவல' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-11', 'Moratuwa', 'මොරටුව', 'மொறட்டுவ' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-12', 'Ratmalana', 'රත්මලාන', 'இரத்மலான' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-13', 'Kesbewa', 'කැස්බෑව', 'கெஸ்பேவ' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Gampaha District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-01', 'Gampaha', 'ගම්පහ', 'கம்பஹா' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-02', 'Negombo', 'මීගමුව', 'நீர்கொழும்பு' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-03', 'Katana', 'කටාන', 'கட்டான' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-04', 'Divulapitiya', 'දිවුලපිටිය', 'திவுலபிட்டிய' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-05', 'Mirigama', 'මීරිගම', 'மீரிகம' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-06', 'Minuwangoda', 'මිනුවන්ගොඩ', 'மினுவங்கொட' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-07', 'Attanagalla', 'අත්තනගල්ල', 'அத்தனகல்ல' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-08', 'Ja-Ela', 'ජා-ඇල', 'ஜா-எல' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-09', 'Mahara', 'මහර', 'மஹர' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-10', 'Dompe', 'දොම්පෙ', 'தொம்பெ' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Kalutara District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-01', 'Kalutara', 'කළුතර', 'களுத்துறை' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-02', 'Beruwala', 'බේරුවල', 'பேருவல' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-03', 'Panadura', 'පානදුර', 'பாணந்துறை' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-04', 'Horana', 'හෝරණ', 'ஹோரண' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Kandy District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-01', 'Kandy', 'මහනුවර', 'கண்டி' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-02', 'Gampola', 'ගම්පොල', 'கம்பொல' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-03', 'Harispattuwa', 'හාරිස්පත්තුව', 'ஹாரிஸ்பத்துவ' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-04', 'Hatharaliyadda', 'හතරලියද්ද', 'ஹதரலியத்த' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-05', 'Kundasale', 'කුණ්ඩසාලේ', 'குண்டசாலே' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;

-- Add "All" GS Division for each DS Division
INSERT INTO gs_divisions (ds_division_id, code, name_en, name_si, name_ta)
SELECT ds.id, ds.code || '-ALL', 'All', 'සියලු', 'அனைத்தும்' FROM ds_divisions ds
ON CONFLICT (code) DO NOTHING;


-- DS Divisions for Matale District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT-01', 'Matale', 'මාතලේ', 'மாத்தளை' FROM districts d WHERE d.code = 'MAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT-02', 'Dambulla', 'දඹුල්ල', 'தம்புள்ள' FROM districts d WHERE d.code = 'MAT' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Nuwara Eliya District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'NUE-01', 'Nuwara Eliya', 'නුවරඑළිය', 'நுவரெலியா' FROM districts d WHERE d.code = 'NUE' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'NUE-02', 'Walapane', 'වලපනේ', 'வலப்பனை' FROM districts d WHERE d.code = 'NUE' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Galle District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-01', 'Galle', 'ගාල්ල', 'காலி' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-02', 'Ambalangoda', 'අම්බලන්ගොඩ', 'அம்பலங்கொட' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-03', 'Karandeniya', 'කරන්දෙණිය', 'கரந்தெனிய' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Matara District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-01', 'Matara', 'මාතර', 'மாத்தறை' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-02', 'Weligama', 'වැලිගම', 'வெலிகம' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Hambantota District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'HAM-01', 'Hambantota', 'හම්බන්තොට', 'அம்பாந்தோட்டை' FROM districts d WHERE d.code = 'HAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'HAM-02', 'Tangalle', 'තංගල්ල', 'தங்காலை' FROM districts d WHERE d.code = 'HAM' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Jaffna District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-01', 'Jaffna', 'යාපනය', 'யாழ்ப்பாணம்' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-02', 'Nallur', 'නල්ලූර්', 'நல்லூர்' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-03', 'Chavakachcheri', 'චාවකච්චේරි', 'சாவகச்சேரி' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Kilinochchi District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KIL-01', 'Kilinochchi', 'කිලිනොච්චිය', 'கிளிநொச்சி' FROM districts d WHERE d.code = 'KIL' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Mannar District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAN-01', 'Mannar', 'මන්නාරම', 'மன்னார்' FROM districts d WHERE d.code = 'MAN' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Vavuniya District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'VAV-01', 'Vavuniya', 'වවුනියාව', 'வவுனியா' FROM districts d WHERE d.code = 'VAV' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Mullaitivu District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MUL-01', 'Mullaitivu', 'මුලතිව්', 'முல்லைத்தீவு' FROM districts d WHERE d.code = 'MUL' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Batticaloa District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-01', 'Batticaloa', 'මඩකලපුව', 'மட்டக்களப்பு' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Ampara District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-01', 'Ampara', 'අම්පාර', 'அம்பாறை' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-02', 'Kalmunai', 'කල්මුණේ', 'கல்முனை' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Trincomalee District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'TRI-01', 'Trincomalee', 'ත්‍රිකුණාමලය', 'திருகோணமலை' FROM districts d WHERE d.code = 'TRI' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Kurunegala District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-01', 'Kurunegala', 'කුරුණෑගල', 'குருநாகல்' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-02', 'Kuliyapitiya', 'කුලියාපිටිය', 'குலியாபிட்டிய' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Puttalam District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-01', 'Puttalam', 'පුත්තලම', 'புத்தளம' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-02', 'Chilaw', 'හලාවත', 'சிலாவத்தை' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Anuradhapura District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-01', 'Anuradhapura', 'අනුරාධපුරය', 'அனுராதபுரம்' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Polonnaruwa District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'POL-01', 'Polonnaruwa', 'පොළොන්නරුව', 'பொலன்னறுவை' FROM districts d WHERE d.code = 'POL' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Badulla District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-01', 'Badulla', 'බදුල්ල', 'பதுளை' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-02', 'Bandarawela', 'බණ්ඩාරවෙල', 'பண்டாரவெல' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Monaragala District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MON-01', 'Monaragala', 'මොණරාගල', 'மொனராகலை' FROM districts d WHERE d.code = 'MON' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Ratnapura District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-01', 'Ratnapura', 'රත්නපුර', 'இரத்தினபுரி' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-02', 'Balangoda', 'බලන්ගොඩ', 'பலங்கொட' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Kegalle District
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KEG-01', 'Kegalle', 'කෑගල්ල', 'கேகாலை' FROM districts d WHERE d.code = 'KEG' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KEG-02', 'Mawanella', 'මාවනැල්ල', 'மாவனெல்ல' FROM districts d WHERE d.code = 'KEG' ON CONFLICT (code) DO NOTHING;
