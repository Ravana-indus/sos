-- Simplified geographic structure: Province → DS Division only
-- First, let's add provinces table and populate it

-- Create provinces table if not exists
CREATE TABLE IF NOT EXISTS provinces (
  id BIGSERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_si TEXT NOT NULL,
  name_ta TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert 9 provinces of Sri Lanka
INSERT INTO provinces (code, name_en, name_si, name_ta) VALUES
('WP', 'Western Province', 'බස්නාහිර පළාත', 'மேல் மாகாணம்'),
('CP', 'Central Province', 'මධ්‍යම පළාත', 'மத்திய மாகாணம்'),
('SP', 'Southern Province', 'දකුණු පළාත', 'தென் மாகாணம்'),
('NP', 'Northern Province', 'උතුරු පළාත', 'வடக்கு மாகாணம்'),
('EP', 'Eastern Province', 'නැගෙනහිර පළාත', 'கிழக்கு மாகாணம்'),
('NWP', 'North Western Province', 'වයඹ පළාත', 'வட மேல் மாகாணம்'),
('NCP', 'North Central Province', 'උතුරු මැද පළාත', 'வட மத்திய மாகாணம்'),
('UP', 'Uva Province', 'ඌව පළාත', 'ஊவா மாகாணம்'),
('SP2', 'Sabaragamuwa Province', 'සබරගමුව පළාත', 'சபரகமுவ மாகாணம்')
ON CONFLICT (code) DO NOTHING;

-- Modify ds_divisions to reference province instead of district
-- Note: You'll need to run this migration separately if the table already exists
-- ALTER TABLE ds_divisions DROP COLUMN IF EXISTS district_id;
-- ALTER TABLE ds_divisions ADD COLUMN IF NOT EXISTS province_id BIGINT REFERENCES provinces(id);


-- DS Divisions for Western Province
INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-COL-01', 'Colombo', 'කොළඹ', 'கொழும்பு' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-COL-02', 'Thimbirigasyaya', 'තිඹිරිගස්යාය', 'திம்பிரிகஸ்யாய' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-COL-03', 'Kolonnawa', 'කොළොන්නාව', 'கொலன்னாவ' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-COL-04', 'Kaduwela', 'කඩුවෙල', 'கடுவெல' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-COL-05', 'Homagama', 'හෝමාගම', 'ஹோமாகம' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-COL-06', 'Seethawaka', 'සීතාවක', 'சீதாவக' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-COL-07', 'Padukka', 'පාදුක්ක', 'பாதுக்க' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-COL-08', 'Maharagama', 'මහරගම', 'மஹரகம' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-COL-09', 'Sri Jayawardenepura Kotte', 'ශ්‍රී ජයවර්ධනපුර කෝට්ටේ', 'ஸ்ரீ ஜயவர்த்தனபுர கோட்டே' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-COL-10', 'Dehiwala', 'දෙහිවල', 'தெஹிவல' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-COL-11', 'Moratuwa', 'මොරටුව', 'மொறட்டுவ' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-COL-12', 'Ratmalana', 'රත්මලාන', 'இரத்மலான' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-COL-13', 'Kesbewa', 'කැස්බෑව', 'கெஸ்பேவ' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-GAM-01', 'Gampaha', 'ගම්පහ', 'கம்பஹா' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-GAM-02', 'Negombo', 'මීගමුව', 'நீர்கொழும்பு' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-GAM-03', 'Katana', 'කටාන', 'கட்டான' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-GAM-04', 'Divulapitiya', 'දිවුලපිටිය', 'திவுலபிட்டிய' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-GAM-05', 'Mirigama', 'මීරිගම', 'மீரிகம' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-GAM-06', 'Minuwangoda', 'මිනුවන්ගොඩ', 'மினுவங்கொட' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-GAM-07', 'Attanagalla', 'අත්තනගල්ල', 'அத்தனகல்ல' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-GAM-08', 'Ja-Ela', 'ජා-ඇල', 'ஜா-எல' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-GAM-09', 'Mahara', 'මහර', 'மஹர' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-GAM-10', 'Dompe', 'දොම්පෙ', 'தொம்பெ' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-KAL-01', 'Kalutara', 'කළුතර', 'களுத்துறை' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-KAL-02', 'Beruwala', 'බේරුවල', 'பேருவல' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-KAL-03', 'Panadura', 'පානදුර', 'பாணந்துறை' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'WP-KAL-04', 'Horana', 'හෝරණ', 'ஹோரண' FROM provinces p WHERE p.code = 'WP'
ON CONFLICT (code) DO NOTHING;


-- DS Divisions for Central Province
INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'CP-KAN-01', 'Kandy', 'මහනුවර', 'கண்டி' FROM provinces p WHERE p.code = 'CP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'CP-KAN-02', 'Gampola', 'ගම්පොල', 'கம்பொல' FROM provinces p WHERE p.code = 'CP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'CP-KAN-03', 'Harispattuwa', 'හාරිස්පත්තුව', 'ஹாரிஸ்பத்துவ' FROM provinces p WHERE p.code = 'CP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'CP-KAN-04', 'Hatharaliyadda', 'හතරලියද්ද', 'ஹதரலியத்த' FROM provinces p WHERE p.code = 'CP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'CP-KAN-05', 'Kundasale', 'කුණ්ඩසාලේ', 'குண்டசாலே' FROM provinces p WHERE p.code = 'CP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'CP-MAT-01', 'Matale', 'මාතලේ', 'மாத்தளை' FROM provinces p WHERE p.code = 'CP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'CP-MAT-02', 'Dambulla', 'දඹුල්ල', 'தம்புள்ள' FROM provinces p WHERE p.code = 'CP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'CP-NUE-01', 'Nuwara Eliya', 'නුවරඑළිය', 'நுவரெலியா' FROM provinces p WHERE p.code = 'CP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'CP-NUE-02', 'Walapane', 'වලපනේ', 'வலப்பனை' FROM provinces p WHERE p.code = 'CP'
ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Southern Province
INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'SP-GAL-01', 'Galle', 'ගාල්ල', 'காலி' FROM provinces p WHERE p.code = 'SP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'SP-GAL-02', 'Ambalangoda', 'අම්බලන්ගොඩ', 'அம்பலங்கொட' FROM provinces p WHERE p.code = 'SP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'SP-GAL-03', 'Karandeniya', 'කරන්දෙණිය', 'கரந்தெனிய' FROM provinces p WHERE p.code = 'SP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'SP-MAT-01', 'Matara', 'මාතර', 'மாத்தறை' FROM provinces p WHERE p.code = 'SP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'SP-MAT-02', 'Weligama', 'වැලිගම', 'வெலிகம' FROM provinces p WHERE p.code = 'SP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'SP-HAM-01', 'Hambantota', 'හම්බන්තොට', 'அம்பாந்தோட்டை' FROM provinces p WHERE p.code = 'SP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'SP-HAM-02', 'Tangalle', 'තංගල්ල', 'தங்காலை' FROM provinces p WHERE p.code = 'SP'
ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Northern Province
INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'NP-JAF-01', 'Jaffna', 'යාපනය', 'யாழ்ப்பாணம்' FROM provinces p WHERE p.code = 'NP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'NP-JAF-02', 'Nallur', 'නල්ලූර්', 'நல்லூர்' FROM provinces p WHERE p.code = 'NP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'NP-JAF-03', 'Chavakachcheri', 'චාවකච්චේරි', 'சாவகச்சேரி' FROM provinces p WHERE p.code = 'NP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'NP-KIL-01', 'Kilinochchi', 'කිලිනොච්චිය', 'கிளிநொச்சி' FROM provinces p WHERE p.code = 'NP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'NP-MAN-01', 'Mannar', 'මන්නාරම', 'மன்னார்' FROM provinces p WHERE p.code = 'NP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'NP-VAV-01', 'Vavuniya', 'වවුනියාව', 'வவுனியா' FROM provinces p WHERE p.code = 'NP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'NP-MUL-01', 'Mullaitivu', 'මුලතිව්', 'முல்லைத்தீவு' FROM provinces p WHERE p.code = 'NP'
ON CONFLICT (code) DO NOTHING;


-- DS Divisions for Eastern Province
INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'EP-BAT-01', 'Batticaloa', 'මඩකලපුව', 'மட்டக்களப்பு' FROM provinces p WHERE p.code = 'EP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'EP-AMP-01', 'Ampara', 'අම්පාර', 'அம்பாறை' FROM provinces p WHERE p.code = 'EP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'EP-TRI-01', 'Trincomalee', 'ත්‍රිකුණාමලය', 'திருகோணமலை' FROM provinces p WHERE p.code = 'EP'
ON CONFLICT (code) DO NOTHING;

-- DS Divisions for North Western Province
INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'NWP-KUR-01', 'Kurunegala', 'කුරුණෑගල', 'குருநாகல்' FROM provinces p WHERE p.code = 'NWP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'NWP-KUR-02', 'Kuliyapitiya', 'කුලියාපිටිය', 'குலியாபிட்டிய' FROM provinces p WHERE p.code = 'NWP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'NWP-PUT-01', 'Puttalam', 'පුත්තලම', 'புத்தளம' FROM provinces p WHERE p.code = 'NWP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'NWP-PUT-02', 'Chilaw', 'හලාවත', 'சிலாவத்தை' FROM provinces p WHERE p.code = 'NWP'
ON CONFLICT (code) DO NOTHING;

-- DS Divisions for North Central Province
INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'NCP-ANU-01', 'Anuradhapura', 'අනුරාධපුරය', 'அனுராதபுரம்' FROM provinces p WHERE p.code = 'NCP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'NCP-POL-01', 'Polonnaruwa', 'පොළොන්නරුව', 'பொலன்னறுவை' FROM provinces p WHERE p.code = 'NCP'
ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Uva Province
INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'UP-BAD-01', 'Badulla', 'බදුල්ල', 'பதுளை' FROM provinces p WHERE p.code = 'UP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'UP-BAD-02', 'Bandarawela', 'බණ්ඩාරවෙල', 'பண்டாரவெல' FROM provinces p WHERE p.code = 'UP'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'UP-MON-01', 'Monaragala', 'මොණරාගල', 'மொனராகலை' FROM provinces p WHERE p.code = 'UP'
ON CONFLICT (code) DO NOTHING;

-- DS Divisions for Sabaragamuwa Province
INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'SP2-RAT-01', 'Ratnapura', 'රත්නපුර', 'இரத்தினபுரி' FROM provinces p WHERE p.code = 'SP2'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'SP2-RAT-02', 'Balangoda', 'බලන්ගොඩ', 'பலங்கொட' FROM provinces p WHERE p.code = 'SP2'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'SP2-KAG-01', 'Kegalle', 'කෑගල්ල', 'கேகாலை' FROM provinces p WHERE p.code = 'SP2'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ds_divisions (province_id, code, name_en, name_si, name_ta)
SELECT p.id, 'SP2-KAG-02', 'Mawanella', 'මාවනැල්ල', 'மாவனெல்ல' FROM provinces p WHERE p.code = 'SP2'
ON CONFLICT (code) DO NOTHING;
