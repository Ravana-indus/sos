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
-- Complete DS Divisions for all 25 districts of Sri Lanka
-- Total: 331 DS Divisions
-- Source: Department of Census and Statistics (2013)

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-01', 'Colombo', 'Colombo', 'Colombo' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-02', 'Kolonnawa', 'Kolonnawa', 'Kolonnawa' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-03', 'Kaduwela', 'Kaduwela', 'Kaduwela' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-04', 'Homagama', 'Homagama', 'Homagama' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-05', 'Seethawaka', 'Seethawaka', 'Seethawaka' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-06', 'Padukka', 'Padukka', 'Padukka' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-07', 'Maharagama', 'Maharagama', 'Maharagama' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-08', 'Sri Jayawardanapura Kotte', 'Sri Jayawardanapura Kotte', 'Sri Jayawardanapura Kotte' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-09', 'Thimbirigasyaya', 'Thimbirigasyaya', 'Thimbirigasyaya' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-10', 'Dehiwala', 'Dehiwala', 'Dehiwala' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-11', 'Ratmalana', 'Ratmalana', 'Ratmalana' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-12', 'Moratuwa', 'Moratuwa', 'Moratuwa' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'COL-13', 'Kesbewa', 'Kesbewa', 'Kesbewa' FROM districts d WHERE d.code = 'COL' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-01', 'Negombo', 'Negombo', 'Negombo' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-02', 'Katana', 'Katana', 'Katana' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-03', 'Divulapitiya', 'Divulapitiya', 'Divulapitiya' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-04', 'Mirigama', 'Mirigama', 'Mirigama' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-05', 'Minuwangoda', 'Minuwangoda', 'Minuwangoda' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-06', 'Wattala', 'Wattala', 'Wattala' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-07', 'Ja-Ela', 'Ja-Ela', 'Ja-Ela' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-08', 'Gampaha', 'Gampaha', 'Gampaha' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-09', 'Attanagalla', 'Attanagalla', 'Attanagalla' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-10', 'Dompe', 'Dompe', 'Dompe' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-11', 'Mahara', 'Mahara', 'Mahara' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-12', 'Kelaniya', 'Kelaniya', 'Kelaniya' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAM-13', 'Biyagama', 'Biyagama', 'Biyagama' FROM districts d WHERE d.code = 'GAM' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-01', 'Panadura', 'Panadura', 'Panadura' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-02', 'Bandaragama', 'Bandaragama', 'Bandaragama' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-03', 'Horana', 'Horana', 'Horana' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-04', 'Ingiriya', 'Ingiriya', 'Ingiriya' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-05', 'Bulathsinhala', 'Bulathsinhala', 'Bulathsinhala' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-06', 'Madurawala', 'Madurawala', 'Madurawala' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-07', 'Millaniya', 'Millaniya', 'Millaniya' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-08', 'Kalutara', 'Kalutara', 'Kalutara' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-09', 'Beruwala', 'Beruwala', 'Beruwala' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-10', 'Dodangoda', 'Dodangoda', 'Dodangoda' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-11', 'Mathugama', 'Mathugama', 'Mathugama' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-12', 'Agalawatta', 'Agalawatta', 'Agalawatta' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-13', 'Palindanuwara', 'Palindanuwara', 'Palindanuwara' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAL-14', 'Walallavita', 'Walallavita', 'Walallavita' FROM districts d WHERE d.code = 'KAL' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-01', 'Thumpane', 'Thumpane', 'Thumpane' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-02', 'Pujapitiya', 'Pujapitiya', 'Pujapitiya' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-03', 'Akurana', 'Akurana', 'Akurana' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-04', 'Pathadumbara', 'Pathadumbara', 'Pathadumbara' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-05', 'Panvila', 'Panvila', 'Panvila' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-06', 'Udadumbara', 'Udadumbara', 'Udadumbara' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-07', 'Minipe', 'Minipe', 'Minipe' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-08', 'Medadumbara', 'Medadumbara', 'Medadumbara' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-09', 'Kundasale', 'Kundasale', 'Kundasale' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-10', 'Kandy Four Gravets & Gangawata Korale', 'Kandy Four Gravets & Gangawata Korale', 'Kandy Four Gravets & Gangawata Korale' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-11', 'Harispattuwa', 'Harispattuwa', 'Harispattuwa' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-12', 'Hatharaliyadda', 'Hatharaliyadda', 'Hatharaliyadda' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-13', 'Yatinuwara', 'Yatinuwara', 'Yatinuwara' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-14', 'Udunuwara', 'Udunuwara', 'Udunuwara' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-15', 'Doluwa', 'Doluwa', 'Doluwa' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-16', 'Pathahewaheta', 'Pathahewaheta', 'Pathahewaheta' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-17', 'Deltota', 'Deltota', 'Deltota' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-18', 'Udapalatha', 'Udapalatha', 'Udapalatha' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-19', 'Ganga Ihala Korale', 'Ganga Ihala Korale', 'Ganga Ihala Korale' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KAN-20', 'Pasbage Korale', 'Pasbage Korale', 'Pasbage Korale' FROM districts d WHERE d.code = 'KAN' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT-01', 'Galewela', 'Galewela', 'Galewela' FROM districts d WHERE d.code = 'MAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT-02', 'Dambulla', 'Dambulla', 'Dambulla' FROM districts d WHERE d.code = 'MAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT-03', 'Naula', 'Naula', 'Naula' FROM districts d WHERE d.code = 'MAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT-04', 'Pallepola', 'Pallepola', 'Pallepola' FROM districts d WHERE d.code = 'MAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT-05', 'Yatawatta', 'Yatawatta', 'Yatawatta' FROM districts d WHERE d.code = 'MAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT-06', 'Matale', 'Matale', 'Matale' FROM districts d WHERE d.code = 'MAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT-07', 'Ambanganga Korale', 'Ambanganga Korale', 'Ambanganga Korale' FROM districts d WHERE d.code = 'MAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT-08', 'Laggala-Pallegama', 'Laggala-Pallegama', 'Laggala-Pallegama' FROM districts d WHERE d.code = 'MAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT-09', 'Wilgamuwa', 'Wilgamuwa', 'Wilgamuwa' FROM districts d WHERE d.code = 'MAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT-10', 'Rattota', 'Rattota', 'Rattota' FROM districts d WHERE d.code = 'MAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT-11', 'Ukuwela', 'Ukuwela', 'Ukuwela' FROM districts d WHERE d.code = 'MAT' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'NUE-01', 'Kothmale', 'Kothmale', 'Kothmale' FROM districts d WHERE d.code = 'NUE' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'NUE-02', 'Hanguranketha', 'Hanguranketha', 'Hanguranketha' FROM districts d WHERE d.code = 'NUE' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'NUE-03', 'Walapane', 'Walapane', 'Walapane' FROM districts d WHERE d.code = 'NUE' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'NUE-04', 'Nuwara Eliya', 'Nuwara Eliya', 'Nuwara Eliya' FROM districts d WHERE d.code = 'NUE' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'NUE-05', 'Ambagamuwa', 'Ambagamuwa', 'Ambagamuwa' FROM districts d WHERE d.code = 'NUE' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-01', 'Bentota', 'Bentota', 'Bentota' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-02', 'Balapitiya', 'Balapitiya', 'Balapitiya' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-03', 'Karandeniya', 'Karandeniya', 'Karandeniya' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-04', 'Elpitiya', 'Elpitiya', 'Elpitiya' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-05', 'Niyagama', 'Niyagama', 'Niyagama' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-06', 'Thawalama', 'Thawalama', 'Thawalama' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-07', 'Neluwa', 'Neluwa', 'Neluwa' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-08', 'Nagoda', 'Nagoda', 'Nagoda' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-09', 'Baddegama', 'Baddegama', 'Baddegama' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-10', 'Welivitiya-Divithura', 'Welivitiya-Divithura', 'Welivitiya-Divithura' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-11', 'Ambalangoda', 'Ambalangoda', 'Ambalangoda' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-12', 'Gonapeenuwala', 'Gonapeenuwala', 'Gonapeenuwala' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-13', 'Hikkaduwa', 'Hikkaduwa', 'Hikkaduwa' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-14', 'Galle Four Gravets', 'Galle Four Gravets', 'Galle Four Gravets' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-15', 'Bope-Poddala', 'Bope-Poddala', 'Bope-Poddala' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-16', 'Akmeemana', 'Akmeemana', 'Akmeemana' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-17', 'Yakkalamulla', 'Yakkalamulla', 'Yakkalamulla' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-18', 'Imaduwa', 'Imaduwa', 'Imaduwa' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'GAL-19', 'Habaraduwa', 'Habaraduwa', 'Habaraduwa' FROM districts d WHERE d.code = 'GAL' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-01', 'Pitabeddara', 'Pitabeddara', 'Pitabeddara' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-02', 'Kotapola', 'Kotapola', 'Kotapola' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-03', 'Pasgoda', 'Pasgoda', 'Pasgoda' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-04', 'Mulatiyana', 'Mulatiyana', 'Mulatiyana' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-05', 'Athuraliya', 'Athuraliya', 'Athuraliya' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-06', 'Akuressa', 'Akuressa', 'Akuressa' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-07', 'Welipitiya', 'Welipitiya', 'Welipitiya' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-08', 'Malimbada', 'Malimbada', 'Malimbada' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-09', 'Kamburupitiya', 'Kamburupitiya', 'Kamburupitiya' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-10', 'Hakmana', 'Hakmana', 'Hakmana' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-11', 'Kirinda Puhulwella', 'Kirinda Puhulwella', 'Kirinda Puhulwella' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-12', 'Thihagoda', 'Thihagoda', 'Thihagoda' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-13', 'Weligama', 'Weligama', 'Weligama' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-14', 'Matara Four Gravets', 'Matara Four Gravets', 'Matara Four Gravets' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-15', 'Devinuwara', 'Devinuwara', 'Devinuwara' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAT2-16', 'Dickwella', 'Dickwella', 'Dickwella' FROM districts d WHERE d.code = 'MAT2' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'HAM-01', 'Sooriyawewa', 'Sooriyawewa', 'Sooriyawewa' FROM districts d WHERE d.code = 'HAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'HAM-02', 'Lunugamvehera', 'Lunugamvehera', 'Lunugamvehera' FROM districts d WHERE d.code = 'HAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'HAM-03', 'Thissamaharama', 'Thissamaharama', 'Thissamaharama' FROM districts d WHERE d.code = 'HAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'HAM-04', 'Hambantota', 'Hambantota', 'Hambantota' FROM districts d WHERE d.code = 'HAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'HAM-05', 'Ambalantota', 'Ambalantota', 'Ambalantota' FROM districts d WHERE d.code = 'HAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'HAM-06', 'Angunakolapelessa', 'Angunakolapelessa', 'Angunakolapelessa' FROM districts d WHERE d.code = 'HAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'HAM-07', 'Weeraketiya', 'Weeraketiya', 'Weeraketiya' FROM districts d WHERE d.code = 'HAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'HAM-08', 'Katuwana', 'Katuwana', 'Katuwana' FROM districts d WHERE d.code = 'HAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'HAM-09', 'Walasmulla', 'Walasmulla', 'Walasmulla' FROM districts d WHERE d.code = 'HAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'HAM-10', 'Okewela', 'Okewela', 'Okewela' FROM districts d WHERE d.code = 'HAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'HAM-11', 'Beliatta', 'Beliatta', 'Beliatta' FROM districts d WHERE d.code = 'HAM' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'HAM-12', 'Tangalle', 'Tangalle', 'Tangalle' FROM districts d WHERE d.code = 'HAM' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-01', 'Island North (Kayts)', 'Island North (Kayts)', 'Island North (Kayts)' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-02', 'Karainagar', 'Karainagar', 'Karainagar' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-03', 'Valikamam West (Chankanai)', 'Valikamam West (Chankanai)', 'Valikamam West (Chankanai)' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-04', 'Valikamam South-West (Sandilipay)', 'Valikamam South-West (Sandilipay)', 'Valikamam South-West (Sandilipay)' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-05', 'Valikamam North (Tellipallai)', 'Valikamam North (Tellipallai)', 'Valikamam North (Tellipallai)' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-06', 'Valikamam South (Uduvil)', 'Valikamam South (Uduvil)', 'Valikamam South (Uduvil)' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-07', 'Valikamam East (Kopay)', 'Valikamam East (Kopay)', 'Valikamam East (Kopay)' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-08', 'Vadamaradchi South-West (Karaveddy)', 'Vadamaradchi South-West (Karaveddy)', 'Vadamaradchi South-West (Karaveddy)' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-09', 'Vadamaradchi East', 'Vadamaradchi East', 'Vadamaradchi East' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-10', 'Vadamaradchi North (Point Pedro)', 'Vadamaradchi North (Point Pedro)', 'Vadamaradchi North (Point Pedro)' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-11', 'Thenmaradchi (Chavakachcheri)', 'Thenmaradchi (Chavakachcheri)', 'Thenmaradchi (Chavakachcheri)' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-12', 'Nallur', 'Nallur', 'Nallur' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-13', 'Jaffna', 'Jaffna', 'Jaffna' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-14', 'Island South (Velanai)', 'Island South (Velanai)', 'Island South (Velanai)' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'JAF-15', 'Delft', 'Delft', 'Delft' FROM districts d WHERE d.code = 'JAF' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAN-01', 'Mannar Town', 'Mannar Town', 'Mannar Town' FROM districts d WHERE d.code = 'MAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAN-02', 'Manthai West', 'Manthai West', 'Manthai West' FROM districts d WHERE d.code = 'MAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAN-03', 'Madhu', 'Madhu', 'Madhu' FROM districts d WHERE d.code = 'MAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAN-04', 'Nanattan', 'Nanattan', 'Nanattan' FROM districts d WHERE d.code = 'MAN' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MAN-05', 'Musali', 'Musali', 'Musali' FROM districts d WHERE d.code = 'MAN' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'VAV-01', 'Vavuniya North', 'Vavuniya North', 'Vavuniya North' FROM districts d WHERE d.code = 'VAV' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'VAV-02', 'Vavuniya South', 'Vavuniya South', 'Vavuniya South' FROM districts d WHERE d.code = 'VAV' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'VAV-03', 'Vavuniya', 'Vavuniya', 'Vavuniya' FROM districts d WHERE d.code = 'VAV' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'VAV-04', 'Vengalacheddikulam', 'Vengalacheddikulam', 'Vengalacheddikulam' FROM districts d WHERE d.code = 'VAV' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MUL-01', 'Thunukkai', 'Thunukkai', 'Thunukkai' FROM districts d WHERE d.code = 'MUL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MUL-02', 'Manthai East', 'Manthai East', 'Manthai East' FROM districts d WHERE d.code = 'MUL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MUL-03', 'Puthukkudiyiruppu', 'Puthukkudiyiruppu', 'Puthukkudiyiruppu' FROM districts d WHERE d.code = 'MUL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MUL-04', 'Oddusuddan', 'Oddusuddan', 'Oddusuddan' FROM districts d WHERE d.code = 'MUL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MUL-05', 'Maritimepattu', 'Maritimepattu', 'Maritimepattu' FROM districts d WHERE d.code = 'MUL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MUL-06', 'Welioya', 'Welioya', 'Welioya' FROM districts d WHERE d.code = 'MUL' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KIL-01', 'Pachchilaipalli', 'Pachchilaipalli', 'Pachchilaipalli' FROM districts d WHERE d.code = 'KIL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KIL-02', 'Kandavalai', 'Kandavalai', 'Kandavalai' FROM districts d WHERE d.code = 'KIL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KIL-03', 'Karachchi', 'Karachchi', 'Karachchi' FROM districts d WHERE d.code = 'KIL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KIL-04', 'Poonakary', 'Poonakary', 'Poonakary' FROM districts d WHERE d.code = 'KIL' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-01', 'Koralai Pattu North (Vaharai)', 'Koralai Pattu North (Vaharai)', 'Koralai Pattu North (Vaharai)' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-02', 'Koralai Pattu Central', 'Koralai Pattu Central', 'Koralai Pattu Central' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-03', 'Koralai Pattu West (Oddamavadi)', 'Koralai Pattu West (Oddamavadi)', 'Koralai Pattu West (Oddamavadi)' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-04', 'Koralai Pattu (Valachchenai)', 'Koralai Pattu (Valachchenai)', 'Koralai Pattu (Valachchenai)' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-05', 'Koralai Pattu South (Kiran)', 'Koralai Pattu South (Kiran)', 'Koralai Pattu South (Kiran)' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-06', 'Eravur Pattu', 'Eravur Pattu', 'Eravur Pattu' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-07', 'Eravur Town', 'Eravur Town', 'Eravur Town' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-08', 'Manmunai North', 'Manmunai North', 'Manmunai North' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-09', 'Manmunai West', 'Manmunai West', 'Manmunai West' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-10', 'Kattankudy', 'Kattankudy', 'Kattankudy' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-11', 'Manmunai Pattu (Araipattai)', 'Manmunai Pattu (Araipattai)', 'Manmunai Pattu (Araipattai)' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-12', 'Manmunai South-West', 'Manmunai South-West', 'Manmunai South-West' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-13', 'Porativu Pattu', 'Porativu Pattu', 'Porativu Pattu' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAT-14', 'Manmunai South & Eruvil Pattu', 'Manmunai South & Eruvil Pattu', 'Manmunai South & Eruvil Pattu' FROM districts d WHERE d.code = 'BAT' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-01', 'Dehiattakandiya', 'Dehiattakandiya', 'Dehiattakandiya' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-02', 'Padiyathalawa', 'Padiyathalawa', 'Padiyathalawa' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-03', 'Mahaoya', 'Mahaoya', 'Mahaoya' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-04', 'Uhana', 'Uhana', 'Uhana' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-05', 'Ampara', 'Ampara', 'Ampara' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-06', 'Navithanveli', 'Navithanveli', 'Navithanveli' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-07', 'Sammanthurai', 'Sammanthurai', 'Sammanthurai' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-08', 'Kalmunai Tamil Division', 'Kalmunai Tamil Division', 'Kalmunai Tamil Division' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-09', 'Kalmunai', 'Kalmunai', 'Kalmunai' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-10', 'Sainthamaruthu', 'Sainthamaruthu', 'Sainthamaruthu' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-11', 'Karaitheevu', 'Karaitheevu', 'Karaitheevu' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-12', 'Ninthavur', 'Ninthavur', 'Ninthavur' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-13', 'Addalaichchenai', 'Addalaichchenai', 'Addalaichchenai' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-14', 'Irakkamam', 'Irakkamam', 'Irakkamam' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-15', 'Akkaraipattu', 'Akkaraipattu', 'Akkaraipattu' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-16', 'Alayadiwembu', 'Alayadiwembu', 'Alayadiwembu' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-17', 'Damana', 'Damana', 'Damana' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-18', 'Thirukkovil', 'Thirukkovil', 'Thirukkovil' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-19', 'Pothuvil', 'Pothuvil', 'Pothuvil' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'AMP-20', 'Lahugala', 'Lahugala', 'Lahugala' FROM districts d WHERE d.code = 'AMP' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'TRI-01', 'Padavi Sri Pura', 'Padavi Sri Pura', 'Padavi Sri Pura' FROM districts d WHERE d.code = 'TRI' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'TRI-02', 'Kuchchaveli', 'Kuchchaveli', 'Kuchchaveli' FROM districts d WHERE d.code = 'TRI' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'TRI-03', 'Gomarankadawala', 'Gomarankadawala', 'Gomarankadawala' FROM districts d WHERE d.code = 'TRI' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'TRI-04', 'Morawewa', 'Morawewa', 'Morawewa' FROM districts d WHERE d.code = 'TRI' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'TRI-05', 'Trincomalee Town and Gravets', 'Trincomalee Town and Gravets', 'Trincomalee Town and Gravets' FROM districts d WHERE d.code = 'TRI' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'TRI-06', 'Thambalagamuwa', 'Thambalagamuwa', 'Thambalagamuwa' FROM districts d WHERE d.code = 'TRI' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'TRI-07', 'Kanthale', 'Kanthale', 'Kanthale' FROM districts d WHERE d.code = 'TRI' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'TRI-08', 'Kinniya', 'Kinniya', 'Kinniya' FROM districts d WHERE d.code = 'TRI' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'TRI-09', 'Muttur', 'Muttur', 'Muttur' FROM districts d WHERE d.code = 'TRI' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'TRI-10', 'Seruvila', 'Seruvila', 'Seruvila' FROM districts d WHERE d.code = 'TRI' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'TRI-11', 'Verugal (Eachchilampattu)', 'Verugal (Eachchilampattu)', 'Verugal (Eachchilampattu)' FROM districts d WHERE d.code = 'TRI' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-01', 'Giribawa', 'Giribawa', 'Giribawa' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-02', 'Galgamuwa', 'Galgamuwa', 'Galgamuwa' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-03', 'Ehetuwewa', 'Ehetuwewa', 'Ehetuwewa' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-04', 'Ambanpola', 'Ambanpola', 'Ambanpola' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-05', 'Kotavehera', 'Kotavehera', 'Kotavehera' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-06', 'Rasnayakapura', 'Rasnayakapura', 'Rasnayakapura' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-07', 'Nikaweratiya', 'Nikaweratiya', 'Nikaweratiya' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-08', 'Maho', 'Maho', 'Maho' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-09', 'Polpithigama', 'Polpithigama', 'Polpithigama' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-10', 'Ibbagamuwa', 'Ibbagamuwa', 'Ibbagamuwa' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-11', 'Ganewatta', 'Ganewatta', 'Ganewatta' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-12', 'Wariyapola', 'Wariyapola', 'Wariyapola' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-13', 'Kobeigane', 'Kobeigane', 'Kobeigane' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-14', 'Bingiriya', 'Bingiriya', 'Bingiriya' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-15', 'Panduwasnuwara West', 'Panduwasnuwara West', 'Panduwasnuwara West' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-16', 'Panduwasnuwara East', 'Panduwasnuwara East', 'Panduwasnuwara East' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-17', 'Bamunakotuwa', 'Bamunakotuwa', 'Bamunakotuwa' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-18', 'Maspotha', 'Maspotha', 'Maspotha' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-19', 'Kurunegala', 'Kurunegala', 'Kurunegala' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-20', 'Mallawapitiya', 'Mallawapitiya', 'Mallawapitiya' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-21', 'Mawathagama', 'Mawathagama', 'Mawathagama' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-22', 'Rideegama', 'Rideegama', 'Rideegama' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-23', 'Weerambugedara', 'Weerambugedara', 'Weerambugedara' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-24', 'Kuliyapitiya East', 'Kuliyapitiya East', 'Kuliyapitiya East' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-25', 'Kuliyapitiya West', 'Kuliyapitiya West', 'Kuliyapitiya West' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-26', 'Udubaddawa', 'Udubaddawa', 'Udubaddawa' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-27', 'Pannala', 'Pannala', 'Pannala' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-28', 'Narammala', 'Narammala', 'Narammala' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-29', 'Alawwa', 'Alawwa', 'Alawwa' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KUR-30', 'Polgahawela', 'Polgahawela', 'Polgahawela' FROM districts d WHERE d.code = 'KUR' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-01', 'Kalpitiya', 'Kalpitiya', 'Kalpitiya' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-02', 'Vanathawilluwa', 'Vanathawilluwa', 'Vanathawilluwa' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-03', 'Karuwalagaswewa', 'Karuwalagaswewa', 'Karuwalagaswewa' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-04', 'Nawagattegama', 'Nawagattegama', 'Nawagattegama' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-05', 'Puttalam', 'Puttalam', 'Puttalam' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-06', 'Mundel', 'Mundel', 'Mundel' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-07', 'Mahakumbukkadawala', 'Mahakumbukkadawala', 'Mahakumbukkadawala' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-08', 'Anamaduwa', 'Anamaduwa', 'Anamaduwa' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-09', 'Pallama', 'Pallama', 'Pallama' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-10', 'Arachchikattuwa', 'Arachchikattuwa', 'Arachchikattuwa' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-11', 'Chilaw', 'Chilaw', 'Chilaw' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-12', 'Madampe', 'Madampe', 'Madampe' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-13', 'Mahawewa', 'Mahawewa', 'Mahawewa' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-14', 'Nattandiya', 'Nattandiya', 'Nattandiya' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-15', 'Wennappuwa', 'Wennappuwa', 'Wennappuwa' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'PUT-16', 'Dankotuwa', 'Dankotuwa', 'Dankotuwa' FROM districts d WHERE d.code = 'PUT' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-01', 'Padaviya', 'Padaviya', 'Padaviya' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-02', 'Kebithigollewa', 'Kebithigollewa', 'Kebithigollewa' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-03', 'Medawachchiya', 'Medawachchiya', 'Medawachchiya' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-04', 'Mahawilachchiya', 'Mahawilachchiya', 'Mahawilachchiya' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-05', 'Nuwaragam Palatha Central', 'Nuwaragam Palatha Central', 'Nuwaragam Palatha Central' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-06', 'Rambewa', 'Rambewa', 'Rambewa' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-07', 'Kahatagasdigiliya', 'Kahatagasdigiliya', 'Kahatagasdigiliya' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-08', 'Horowpothana', 'Horowpothana', 'Horowpothana' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-09', 'Galenbindunuwewa', 'Galenbindunuwewa', 'Galenbindunuwewa' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-10', 'Mihinthale', 'Mihinthale', 'Mihinthale' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-11', 'Nuwaragam Palatha East', 'Nuwaragam Palatha East', 'Nuwaragam Palatha East' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-12', 'Nachchaduwa', 'Nachchaduwa', 'Nachchaduwa' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-13', 'Nochchiyagama', 'Nochchiyagama', 'Nochchiyagama' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-14', 'Rajanganaya', 'Rajanganaya', 'Rajanganaya' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-15', 'Thambuttegama', 'Thambuttegama', 'Thambuttegama' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-16', 'Thalawa', 'Thalawa', 'Thalawa' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-17', 'Thirappane', 'Thirappane', 'Thirappane' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-18', 'Kekirawa', 'Kekirawa', 'Kekirawa' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-19', 'Palugaswewa', 'Palugaswewa', 'Palugaswewa' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-20', 'Ipalogama', 'Ipalogama', 'Ipalogama' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-21', 'Galnewa', 'Galnewa', 'Galnewa' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'ANU-22', 'Palagala', 'Palagala', 'Palagala' FROM districts d WHERE d.code = 'ANU' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'POL-01', 'Hingurakgoda', 'Hingurakgoda', 'Hingurakgoda' FROM districts d WHERE d.code = 'POL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'POL-02', 'Medirigiriya', 'Medirigiriya', 'Medirigiriya' FROM districts d WHERE d.code = 'POL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'POL-03', 'Lankapura', 'Lankapura', 'Lankapura' FROM districts d WHERE d.code = 'POL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'POL-04', 'Welikanda', 'Welikanda', 'Welikanda' FROM districts d WHERE d.code = 'POL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'POL-05', 'Dimbulagala', 'Dimbulagala', 'Dimbulagala' FROM districts d WHERE d.code = 'POL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'POL-06', 'Thamankaduwa', 'Thamankaduwa', 'Thamankaduwa' FROM districts d WHERE d.code = 'POL' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'POL-07', 'Elahera', 'Elahera', 'Elahera' FROM districts d WHERE d.code = 'POL' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-01', 'Mahiyanganaya', 'Mahiyanganaya', 'Mahiyanganaya' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-02', 'Rideemaliyadda', 'Rideemaliyadda', 'Rideemaliyadda' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-03', 'Meegahakivula', 'Meegahakivula', 'Meegahakivula' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-04', 'Kandaketiya', 'Kandaketiya', 'Kandaketiya' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-05', 'Soranathota', 'Soranathota', 'Soranathota' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-06', 'Passara', 'Passara', 'Passara' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-07', 'Lunugala', 'Lunugala', 'Lunugala' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-08', 'Badulla', 'Badulla', 'Badulla' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-09', 'Hali-Ela', 'Hali-Ela', 'Hali-Ela' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-10', 'Uva Paranagama', 'Uva Paranagama', 'Uva Paranagama' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-11', 'Welimada', 'Welimada', 'Welimada' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-12', 'Bandarawela', 'Bandarawela', 'Bandarawela' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-13', 'Ella', 'Ella', 'Ella' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-14', 'Haputale', 'Haputale', 'Haputale' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'BAD-15', 'Haldummulla', 'Haldummulla', 'Haldummulla' FROM districts d WHERE d.code = 'BAD' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MON-01', 'Bibile', 'Bibile', 'Bibile' FROM districts d WHERE d.code = 'MON' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MON-02', 'Madulla', 'Madulla', 'Madulla' FROM districts d WHERE d.code = 'MON' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MON-03', 'Medagama', 'Medagama', 'Medagama' FROM districts d WHERE d.code = 'MON' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MON-04', 'Siyambalanduwa', 'Siyambalanduwa', 'Siyambalanduwa' FROM districts d WHERE d.code = 'MON' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MON-05', 'Moneragala', 'Moneragala', 'Moneragala' FROM districts d WHERE d.code = 'MON' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MON-06', 'Badalkumbura', 'Badalkumbura', 'Badalkumbura' FROM districts d WHERE d.code = 'MON' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MON-07', 'Wellawaya', 'Wellawaya', 'Wellawaya' FROM districts d WHERE d.code = 'MON' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MON-08', 'Buttala', 'Buttala', 'Buttala' FROM districts d WHERE d.code = 'MON' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MON-09', 'Katharagama', 'Katharagama', 'Katharagama' FROM districts d WHERE d.code = 'MON' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MON-10', 'Thanamalvila', 'Thanamalvila', 'Thanamalvila' FROM districts d WHERE d.code = 'MON' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'MON-11', 'Sevanagala', 'Sevanagala', 'Sevanagala' FROM districts d WHERE d.code = 'MON' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-01', 'Eheliyagoda', 'Eheliyagoda', 'Eheliyagoda' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-02', 'Kuruvita', 'Kuruvita', 'Kuruvita' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-03', 'Kiriella', 'Kiriella', 'Kiriella' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-04', 'Ratnapura', 'Ratnapura', 'Ratnapura' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-05', 'Imbulpe', 'Imbulpe', 'Imbulpe' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-06', 'Balangoda', 'Balangoda', 'Balangoda' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-07', 'Opanayake', 'Opanayake', 'Opanayake' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-08', 'Pelmadulla', 'Pelmadulla', 'Pelmadulla' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-09', 'Elapatha', 'Elapatha', 'Elapatha' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-10', 'Ayagama', 'Ayagama', 'Ayagama' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-11', 'Kalawana', 'Kalawana', 'Kalawana' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-12', 'Nivithigala', 'Nivithigala', 'Nivithigala' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-13', 'Kahawatta', 'Kahawatta', 'Kahawatta' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-14', 'Godakawela', 'Godakawela', 'Godakawela' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-15', 'Weligepola', 'Weligepola', 'Weligepola' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-16', 'Embilipitiya', 'Embilipitiya', 'Embilipitiya' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'RAT-17', 'Kolonna', 'Kolonna', 'Kolonna' FROM districts d WHERE d.code = 'RAT' ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KEG-01', 'Rambukkana', 'Rambukkana', 'Rambukkana' FROM districts d WHERE d.code = 'KEG' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KEG-02', 'Mawanella', 'Mawanella', 'Mawanella' FROM districts d WHERE d.code = 'KEG' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KEG-03', 'Aranayaka', 'Aranayaka', 'Aranayaka' FROM districts d WHERE d.code = 'KEG' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KEG-04', 'Kegalle', 'Kegalle', 'Kegalle' FROM districts d WHERE d.code = 'KEG' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KEG-05', 'Galigamuwa', 'Galigamuwa', 'Galigamuwa' FROM districts d WHERE d.code = 'KEG' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KEG-06', 'Warakapola', 'Warakapola', 'Warakapola' FROM districts d WHERE d.code = 'KEG' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KEG-07', 'Ruwanwella', 'Ruwanwella', 'Ruwanwella' FROM districts d WHERE d.code = 'KEG' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KEG-08', 'Bulathkohupitiya', 'Bulathkohupitiya', 'Bulathkohupitiya' FROM districts d WHERE d.code = 'KEG' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KEG-09', 'Yatiyanthota', 'Yatiyanthota', 'Yatiyanthota' FROM districts d WHERE d.code = 'KEG' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KEG-10', 'Dehiovita', 'Dehiovita', 'Dehiovita' FROM districts d WHERE d.code = 'KEG' ON CONFLICT (code) DO NOTHING;
INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)
SELECT d.id, 'KEG-11', 'Deraniyagala', 'Deraniyagala', 'Deraniyagala' FROM districts d WHERE d.code = 'KEG' ON CONFLICT (code) DO NOTHING;


-- Add 'All' GS Division for each DS Division
INSERT INTO gs_divisions (ds_division_id, code, name_en, name_si, name_ta)
SELECT ds.id, ds.code || '-ALL', 'All', 'සියලු', 'அனைத்தும்' FROM ds_divisions ds
ON CONFLICT (code) DO NOTHING;
