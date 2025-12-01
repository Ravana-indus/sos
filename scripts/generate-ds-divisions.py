#!/usr/bin/env python3
"""
Generate SQL INSERT statements for all 331 DS Divisions in Sri Lanka
Based on official Department of Census and Statistics data (2013)
"""

# DS Divisions data: (District Code, DS Division Name in English)
ds_divisions_data = [
    # Colombo District
    ("COL", "Colombo"),
    ("COL", "Kolonnawa"),
    ("COL", "Kaduwela"),
    ("COL", "Homagama"),
    ("COL", "Seethawaka"),
    ("COL", "Padukka"),
    ("COL", "Maharagama"),
    ("COL", "Sri Jayawardanapura Kotte"),
    ("COL", "Thimbirigasyaya"),
    ("COL", "Dehiwala"),
    ("COL", "Ratmalana"),
    ("COL", "Moratuwa"),
    ("COL", "Kesbewa"),
    
    # Gampaha District
    ("GAM", "Negombo"),
    ("GAM", "Katana"),
    ("GAM", "Divulapitiya"),
    ("GAM", "Mirigama"),
    ("GAM", "Minuwangoda"),
    ("GAM", "Wattala"),
    ("GAM", "Ja-Ela"),
    ("GAM", "Gampaha"),
    ("GAM", "Attanagalla"),
    ("GAM", "Dompe"),
    ("GAM", "Mahara"),
    ("GAM", "Kelaniya"),
    ("GAM", "Biyagama"),
    
    # Kalutara District
    ("KAL", "Panadura"),
    ("KAL", "Bandaragama"),
    ("KAL", "Horana"),
    ("KAL", "Ingiriya"),
    ("KAL", "Bulathsinhala"),
    ("KAL", "Madurawala"),
    ("KAL", "Millaniya"),
    ("KAL", "Kalutara"),
    ("KAL", "Beruwala"),
    ("KAL", "Dodangoda"),
    ("KAL", "Mathugama"),
    ("KAL", "Agalawatta"),
    ("KAL", "Palindanuwara"),
    ("KAL", "Walallavita"),
    
    # Kandy District
    ("KAN", "Thumpane"),
    ("KAN", "Pujapitiya"),
    ("KAN", "Akurana"),
    ("KAN", "Pathadumbara"),
    ("KAN", "Panvila"),
    ("KAN", "Udadumbara"),
    ("KAN", "Minipe"),
    ("KAN", "Medadumbara"),
    ("KAN", "Kundasale"),
    ("KAN", "Kandy Four Gravets & Gangawata Korale"),
    ("KAN", "Harispattuwa"),
    ("KAN", "Hatharaliyadda"),
    ("KAN", "Yatinuwara"),
    ("KAN", "Udunuwara"),
    ("KAN", "Doluwa"),
    ("KAN", "Pathahewaheta"),
    ("KAN", "Deltota"),
    ("KAN", "Udapalatha"),
    ("KAN", "Ganga Ihala Korale"),
    ("KAN", "Pasbage Korale"),
    
    # Matale District
    ("MAT", "Galewela"),
    ("MAT", "Dambulla"),
    ("MAT", "Naula"),
    ("MAT", "Pallepola"),
    ("MAT", "Yatawatta"),
    ("MAT", "Matale"),
    ("MAT", "Ambanganga Korale"),
    ("MAT", "Laggala-Pallegama"),
    ("MAT", "Wilgamuwa"),
    ("MAT", "Rattota"),
    ("MAT", "Ukuwela"),
    
    # Nuwara Eliya District
    ("NUE", "Kothmale"),
    ("NUE", "Hanguranketha"),
    ("NUE", "Walapane"),
    ("NUE", "Nuwara Eliya"),
    ("NUE", "Ambagamuwa"),
    
    # Galle District
    ("GAL", "Bentota"),
    ("GAL", "Balapitiya"),
    ("GAL", "Karandeniya"),
    ("GAL", "Elpitiya"),
    ("GAL", "Niyagama"),
    ("GAL", "Thawalama"),
    ("GAL", "Neluwa"),
    ("GAL", "Nagoda"),
    ("GAL", "Baddegama"),
    ("GAL", "Welivitiya-Divithura"),
    ("GAL", "Ambalangoda"),
    ("GAL", "Gonapeenuwala"),
    ("GAL", "Hikkaduwa"),
    ("GAL", "Galle Four Gravets"),
    ("GAL", "Bope-Poddala"),
    ("GAL", "Akmeemana"),
    ("GAL", "Yakkalamulla"),
    ("GAL", "Imaduwa"),
    ("GAL", "Habaraduwa"),
    
    # Matara District
    ("MAT2", "Pitabeddara"),
    ("MAT2", "Kotapola"),
    ("MAT2", "Pasgoda"),
    ("MAT2", "Mulatiyana"),
    ("MAT2", "Athuraliya"),
    ("MAT2", "Akuressa"),
    ("MAT2", "Welipitiya"),
    ("MAT2", "Malimbada"),
    ("MAT2", "Kamburupitiya"),
    ("MAT2", "Hakmana"),
    ("MAT2", "Kirinda Puhulwella"),
    ("MAT2", "Thihagoda"),
    ("MAT2", "Weligama"),
    ("MAT2", "Matara Four Gravets"),
    ("MAT2", "Devinuwara"),
    ("MAT2", "Dickwella"),
    
    # Hambantota District
    ("HAM", "Sooriyawewa"),
    ("HAM", "Lunugamvehera"),
    ("HAM", "Thissamaharama"),
    ("HAM", "Hambantota"),
    ("HAM", "Ambalantota"),
    ("HAM", "Angunakolapelessa"),
    ("HAM", "Weeraketiya"),
    ("HAM", "Katuwana"),
    ("HAM", "Walasmulla"),
    ("HAM", "Okewela"),
    ("HAM", "Beliatta"),
    ("HAM", "Tangalle"),
    
    # Jaffna District
    ("JAF", "Island North (Kayts)"),
    ("JAF", "Karainagar"),
    ("JAF", "Valikamam West (Chankanai)"),
    ("JAF", "Valikamam South-West (Sandilipay)"),
    ("JAF", "Valikamam North (Tellipallai)"),
    ("JAF", "Valikamam South (Uduvil)"),
    ("JAF", "Valikamam East (Kopay)"),
    ("JAF", "Vadamaradchi South-West (Karaveddy)"),
    ("JAF", "Vadamaradchi East"),
    ("JAF", "Vadamaradchi North (Point Pedro)"),
    ("JAF", "Thenmaradchi (Chavakachcheri)"),
    ("JAF", "Nallur"),
    ("JAF", "Jaffna"),
    ("JAF", "Island South (Velanai)"),
    ("JAF", "Delft"),
    
    # Mannar District
    ("MAN", "Mannar Town"),
    ("MAN", "Manthai West"),
    ("MAN", "Madhu"),
    ("MAN", "Nanattan"),
    ("MAN", "Musali"),
    
    # Vavuniya District
    ("VAV", "Vavuniya North"),
    ("VAV", "Vavuniya South"),
    ("VAV", "Vavuniya"),
    ("VAV", "Vengalacheddikulam"),
    
    # Mullaitivu District
    ("MUL", "Thunukkai"),
    ("MUL", "Manthai East"),
    ("MUL", "Puthukkudiyiruppu"),
    ("MUL", "Oddusuddan"),
    ("MUL", "Maritimepattu"),
    ("MUL", "Welioya"),
    
    # Kilinochchi District
    ("KIL", "Pachchilaipalli"),
    ("KIL", "Kandavalai"),
    ("KIL", "Karachchi"),
    ("KIL", "Poonakary"),
    
    # Batticaloa District
    ("BAT", "Koralai Pattu North (Vaharai)"),
    ("BAT", "Koralai Pattu Central"),
    ("BAT", "Koralai Pattu West (Oddamavadi)"),
    ("BAT", "Koralai Pattu (Valachchenai)"),
    ("BAT", "Koralai Pattu South (Kiran)"),
    ("BAT", "Eravur Pattu"),
    ("BAT", "Eravur Town"),
    ("BAT", "Manmunai North"),
    ("BAT", "Manmunai West"),
    ("BAT", "Kattankudy"),
    ("BAT", "Manmunai Pattu (Araipattai)"),
    ("BAT", "Manmunai South-West"),
    ("BAT", "Porativu Pattu"),
    ("BAT", "Manmunai South & Eruvil Pattu"),
    
    # Ampara District
    ("AMP", "Dehiattakandiya"),
    ("AMP", "Padiyathalawa"),
    ("AMP", "Mahaoya"),
    ("AMP", "Uhana"),
    ("AMP", "Ampara"),
    ("AMP", "Navithanveli"),
    ("AMP", "Sammanthurai"),
    ("AMP", "Kalmunai Tamil Division"),
    ("AMP", "Kalmunai"),
    ("AMP", "Sainthamaruthu"),
    ("AMP", "Karaitheevu"),
    ("AMP", "Ninthavur"),
    ("AMP", "Addalaichchenai"),
    ("AMP", "Irakkamam"),
    ("AMP", "Akkaraipattu"),
    ("AMP", "Alayadiwembu"),
    ("AMP", "Damana"),
    ("AMP", "Thirukkovil"),
    ("AMP", "Pothuvil"),
    ("AMP", "Lahugala"),
    
    # Trincomalee District
    ("TRI", "Padavi Sri Pura"),
    ("TRI", "Kuchchaveli"),
    ("TRI", "Gomarankadawala"),
    ("TRI", "Morawewa"),
    ("TRI", "Trincomalee Town and Gravets"),
    ("TRI", "Thambalagamuwa"),
    ("TRI", "Kanthale"),
    ("TRI", "Kinniya"),
    ("TRI", "Muttur"),
    ("TRI", "Seruvila"),
    ("TRI", "Verugal (Eachchilampattu)"),
    
    # Kurunegala District
    ("KUR", "Giribawa"),
    ("KUR", "Galgamuwa"),
    ("KUR", "Ehetuwewa"),
    ("KUR", "Ambanpola"),
    ("KUR", "Kotavehera"),
    ("KUR", "Rasnayakapura"),
    ("KUR", "Nikaweratiya"),
    ("KUR", "Maho"),
    ("KUR", "Polpithigama"),
    ("KUR", "Ibbagamuwa"),
    ("KUR", "Ganewatta"),
    ("KUR", "Wariyapola"),
    ("KUR", "Kobeigane"),
    ("KUR", "Bingiriya"),
    ("KUR", "Panduwasnuwara West"),
    ("KUR", "Panduwasnuwara East"),
    ("KUR", "Bamunakotuwa"),
    ("KUR", "Maspotha"),
    ("KUR", "Kurunegala"),
    ("KUR", "Mallawapitiya"),
    ("KUR", "Mawathagama"),
    ("KUR", "Rideegama"),
    ("KUR", "Weerambugedara"),
    ("KUR", "Kuliyapitiya East"),
    ("KUR", "Kuliyapitiya West"),
    ("KUR", "Udubaddawa"),
    ("KUR", "Pannala"),
    ("KUR", "Narammala"),
    ("KUR", "Alawwa"),
    ("KUR", "Polgahawela"),
    
    # Puttalam District
    ("PUT", "Kalpitiya"),
    ("PUT", "Vanathawilluwa"),
    ("PUT", "Karuwalagaswewa"),
    ("PUT", "Nawagattegama"),
    ("PUT", "Puttalam"),
    ("PUT", "Mundel"),
    ("PUT", "Mahakumbukkadawala"),
    ("PUT", "Anamaduwa"),
    ("PUT", "Pallama"),
    ("PUT", "Arachchikattuwa"),
    ("PUT", "Chilaw"),
    ("PUT", "Madampe"),
    ("PUT", "Mahawewa"),
    ("PUT", "Nattandiya"),
    ("PUT", "Wennappuwa"),
    ("PUT", "Dankotuwa"),
    
    # Anuradhapura District
    ("ANU", "Padaviya"),
    ("ANU", "Kebithigollewa"),
    ("ANU", "Medawachchiya"),
    ("ANU", "Mahawilachchiya"),
    ("ANU", "Nuwaragam Palatha Central"),
    ("ANU", "Rambewa"),
    ("ANU", "Kahatagasdigiliya"),
    ("ANU", "Horowpothana"),
    ("ANU", "Galenbindunuwewa"),
    ("ANU", "Mihinthale"),
    ("ANU", "Nuwaragam Palatha East"),
    ("ANU", "Nachchaduwa"),
    ("ANU", "Nochchiyagama"),
    ("ANU", "Rajanganaya"),
    ("ANU", "Thambuttegama"),
    ("ANU", "Thalawa"),
    ("ANU", "Thirappane"),
    ("ANU", "Kekirawa"),
    ("ANU", "Palugaswewa"),
    ("ANU", "Ipalogama"),
    ("ANU", "Galnewa"),
    ("ANU", "Palagala"),
    
    # Polonnaruwa District
    ("POL", "Hingurakgoda"),
    ("POL", "Medirigiriya"),
    ("POL", "Lankapura"),
    ("POL", "Welikanda"),
    ("POL", "Dimbulagala"),
    ("POL", "Thamankaduwa"),
    ("POL", "Elahera"),
    
    # Badulla District
    ("BAD", "Mahiyanganaya"),
    ("BAD", "Rideemaliyadda"),
    ("BAD", "Meegahakivula"),
    ("BAD", "Kandaketiya"),
    ("BAD", "Soranathota"),
    ("BAD", "Passara"),
    ("BAD", "Lunugala"),
    ("BAD", "Badulla"),
    ("BAD", "Hali-Ela"),
    ("BAD", "Uva Paranagama"),
    ("BAD", "Welimada"),
    ("BAD", "Bandarawela"),
    ("BAD", "Ella"),
    ("BAD", "Haputale"),
    ("BAD", "Haldummulla"),
    
    # Monaragala District
    ("MON", "Bibile"),
    ("MON", "Madulla"),
    ("MON", "Medagama"),
    ("MON", "Siyambalanduwa"),
    ("MON", "Moneragala"),
    ("MON", "Badalkumbura"),
    ("MON", "Wellawaya"),
    ("MON", "Buttala"),
    ("MON", "Katharagama"),
    ("MON", "Thanamalvila"),
    ("MON", "Sevanagala"),
    
    # Ratnapura District
    ("RAT", "Eheliyagoda"),
    ("RAT", "Kuruvita"),
    ("RAT", "Kiriella"),
    ("RAT", "Ratnapura"),
    ("RAT", "Imbulpe"),
    ("RAT", "Balangoda"),
    ("RAT", "Opanayake"),
    ("RAT", "Pelmadulla"),
    ("RAT", "Elapatha"),
    ("RAT", "Ayagama"),
    ("RAT", "Kalawana"),
    ("RAT", "Nivithigala"),
    ("RAT", "Kahawatta"),
    ("RAT", "Godakawela"),
    ("RAT", "Weligepola"),
    ("RAT", "Embilipitiya"),
    ("RAT", "Kolonna"),
    
    # Kegalle District
    ("KEG", "Rambukkana"),
    ("KEG", "Mawanella"),
    ("KEG", "Aranayaka"),
    ("KEG", "Kegalle"),
    ("KEG", "Galigamuwa"),
    ("KEG", "Warakapola"),
    ("KEG", "Ruwanwella"),
    ("KEG", "Bulathkohupitiya"),
    ("KEG", "Yatiyanthota"),
    ("KEG", "Dehiovita"),
    ("KEG", "Deraniyagala"),
]

print("-- Complete DS Divisions for all 25 districts of Sri Lanka")
print("-- Total: 331 DS Divisions")
print("-- Source: Department of Census and Statistics (2013)")
print()

counter = 1
for district_code, ds_name in ds_divisions_data:
    code = f"{district_code}-{counter:02d}"
    # For simplicity, using English name for all languages
    # You can add proper Sinhala and Tamil translations later
    print(f"INSERT INTO ds_divisions (district_id, code, name_en, name_si, name_ta)")
    print(f"SELECT d.id, '{code}', '{ds_name}', '{ds_name}', '{ds_name}' FROM districts d WHERE d.code = '{district_code}' ON CONFLICT (code) DO NOTHING;")
    
    # Reset counter for each new district
    if counter < len([x for x in ds_divisions_data if x[0] == district_code]):
        counter += 1
    else:
        counter = 1
        print()

print()
print("-- Add 'All' GS Division for each DS Division")
print("INSERT INTO gs_divisions (ds_division_id, code, name_en, name_si, name_ta)")
print("SELECT ds.id, ds.code || '-ALL', 'All', 'සියලු', 'அனைத்தும்' FROM ds_divisions ds")
print("ON CONFLICT (code) DO NOTHING;")
