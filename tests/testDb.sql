DROP TABLE IF EXISTS "albums";
CREATE TABLE albums (
 album_id TEXT PRIMARY KEY, name TEXT NOT NULL, artist TEXT NOT NULL,
 uri TEXT NOT NULL UNIQUE, track_count INTEGER
)

DROP TABLE IF EXISTS "artists";
CREATE TABLE artists (
 artist_id TEXT PRIMARY KEY, name TEXT NOT NULL, uri TEXT NOT NULL UNIQUE
)

DROP TABLE IF EXISTS "playlists";
CREATE TABLE playlists (
 playlist_id INTEGER PRIMARY KEY, name TEXT NOT NULL, path TEXT, uri TEXT NOT NULL UNIQUE,
 distinguished_kind INTEGER, folder INTEGER
)

DROP TABLE IF EXISTS "tracks";
CREATE TABLE tracks (
 track_id INTEGER PRIMARY KEY, name TEXT, artist TEXT, album_artist TEXT,
 album TEXT, genre TEXT, rating INTEGER, compilation INTEGER, year INTEGER,
 track_number INTEGER, disc_number INTEGER, location TEXT, path TEXT NOT NULL UNIQUE,
 uri TEXT NOT NULL UNIQUE
)

DROP TABLE IF EXISTS "vox_albums";
CREATE TABLE vox_albums (
 id INTEGER PRIMARY KEY, sentence TEXT NOT NULL, album TEXT NOT NULL,
 artist TEXT, album_id TEXT, uri TEXT,
 FOREIGN KEY(album_id) REFERENCES albums(album_id)
)

DROP TABLE IF EXISTS "vox_artists";
CREATE TABLE vox_artists (
 id INTEGER PRIMARY KEY, sentence TEXT NOT NULL, artist TEXT NOT NULL,
 artist_id TEXT, uri TEXT,
 FOREIGN KEY(artist_id) REFERENCES artists(artist_id)
)

DROP TABLE IF EXISTS "vox_genres";
CREATE TABLE vox_genres (id INTEGER PRIMARY KEY, sentence TEXT NOT NULL, genre TEXT NOT NULL)

DROP TABLE IF EXISTS "vox_playlists";
CREATE TABLE vox_playlists (
 id INTEGER PRIMARY KEY, sentence TEXT NOT NULL, playlist_id INTEGER NOT NULL,
 FOREIGN KEY(playlist_id) REFERENCES playlists(playlist_id)
)

DROP TABLE IF EXISTS "vox_tracks";
CREATE TABLE vox_tracks (
 id INTEGER PRIMARY KEY, sentence TEXT NOT NULL, track_id INTEGER NOT NULL,
 FOREIGN KEY(track_id) REFERENCES tracks(track_id)
)

INSERT INTO "playlists" ("playlist_id", "name", "path", "uri", "distinguished_kind", "folder") VALUES
('407288', 'Danse', '/home/pi/music/_playlists/Danse.m3u8', 'library:playlist:1', NULL, NULL);

INSERT INTO "tracks" ("track_id", "name", "artist", "album_artist", "album", "genre", "disc_number", "track_number", "year", "location", "rating", "compilation", path, uri) VALUES
('8368', 'Take On Me', 'A-Ha', NULL, NULL, 'Pop', NULL, NULL, '1985', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/A-Ha/Hunting%20High%20and%20Low/01%20Take%20on%20Me.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/A-Ha/Hunting High and Low/01 Take on Me.mp3', 'library:track:1'),
('16816', 'Blew', 'Nirvana', NULL, 'Bleach', 'Grunge', NULL, '1', '1989', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Bleach/01%20Blew.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Bleach/01 Blew.mp3', 'library:track:2'),
('16842', 'Serve The Servants', 'Nirvana', NULL, 'In Utero', 'Grunge', NULL, '1', '1993', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/In%20Utero/01%20Serve%20The%20Servants.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/In Utero/01 Serve The Servants.mp3', 'library:track:3'),
('16896', 'Smells Like Teen Spirit', 'Nirvana', NULL, 'Nevermind', 'Grunge', NULL, '1', '1991', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Nevermind/01%20Smells%20Like%20Teen%20Spirit.mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Nevermind/01 Smells Like Teen Spirit.mp3', 'library:track:4'),
('16920', 'About A Girl', 'Nirvana', NULL, 'Unplugged In New York', 'Acoustic', NULL, '1', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Unplugged%20In%20New%20York/01%20About%20A%20Girl.mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Unplugged In New York/01 About A Girl.mp3', 'library:track:5'),
('16922', 'Come As You Are', 'Nirvana', NULL, 'Unplugged In New York', 'Acoustic', NULL, '2', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Unplugged%20In%20New%20York/02%20Come%20As%20You%20Are.mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Unplugged In New York/02 Come As You Are.mp3', 'library:track:6'),
('16924', 'Jesus Doesn''t Want Me For A Sunbeam', 'Nirvana', NULL, 'Unplugged In New York', 'Acoustic', NULL, '3', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Unplugged%20In%20New%20York/03%20Jesus%20Doesn''t%20Want%20Me%20For%20A%20Sunbeam.mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Unplugged In New York/03 Jesus Doesn''t Want Me For A Sunbeam.mp3', 'library:track:7'),
('16926', 'The Man Who Sold The World', 'Nirvana', NULL, 'Unplugged In New York', 'Acoustic', NULL, '4', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Unplugged%20In%20New%20York/04%20The%20Man%20Who%20Sold%20The%20World.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Unplugged In New York/04 The Man Who Sold The World.mp3', 'library:track:8'),
('16928', 'Pennyroyal Tea', 'Nirvana', NULL, 'Unplugged In New York', 'Acoustic', NULL, '5', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Unplugged%20In%20New%20York/05%20Pennyroyal%20Tea.mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Unplugged In New York/05 Pennyroyal Tea.mp3', 'library:track:9'),
('16930', 'Dumb', 'Nirvana', NULL, 'Unplugged In New York', 'Acoustic', NULL, '6', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Unplugged%20In%20New%20York/06%20Dumb.mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Unplugged In New York/06 Dumb.mp3', 'library:track:10'),
('16932', 'Polly', 'Nirvana', NULL, 'Unplugged In New York', 'Acoustic', NULL, '7', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Unplugged%20In%20New%20York/07%20Polly.mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Unplugged In New York/07 Polly.mp3', 'library:track:11'),
('16934', 'On A Plain', 'Nirvana', NULL, 'Unplugged In New York', 'Acoustic', NULL, '8', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Unplugged%20In%20New%20York/08%20On%20A%20Plain.mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Unplugged In New York/08 On A Plain.mp3', 'library:track:12'),
('16936', 'Something In The Way', 'Nirvana', NULL, 'Unplugged In New York', 'Acoustic', NULL, '9', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Unplugged%20In%20New%20York/09%20Something%20In%20The%20Way.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Unplugged In New York/09 Something In The Way.mp3', 'library:track:13'),
('16938', 'Plateau', 'Nirvana', NULL, 'Unplugged In New York', 'Acoustic', NULL, '10', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Unplugged%20In%20New%20York/10%20Plateau.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Unplugged In New York/10 Plateau.mp3', 'library:track:14'),
('16940', 'Oh Me', 'Nirvana', NULL, 'Unplugged In New York', 'Acoustic', NULL, '11', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Unplugged%20In%20New%20York/11%20Oh%20Me.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Unplugged In New York/11 Oh Me.mp3', 'library:track:15'),
('16942', 'Lake Of Fire', 'Nirvana', NULL, 'Unplugged In New York', 'Acoustic', NULL, '12', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Unplugged%20In%20New%20York/12%20Lake%20Of%20Fire.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Unplugged In New York/12 Lake Of Fire.mp3', 'library:track:16'),
('16944', 'All Apologies', 'Nirvana', NULL, 'Unplugged In New York', 'Acoustic', NULL, '13', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Unplugged%20In%20New%20York/13%20All%20Apologies.mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Unplugged In New York/13 All Apologies.mp3', 'library:track:17'),
('16946', 'Where Did You Sleep Last Night', 'Nirvana', NULL, 'Unplugged In New York', 'Acoustic', NULL, '14', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Nirvana/Unplugged%20In%20New%20York/14%20Where%20Did%20You%20Sleep%20Last%20Night.mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Nirvana/Unplugged In New York/14 Where Did You Sleep Last Night.mp3', 'library:track:18'),
('24316', 'Jungle Love', 'Morris Day and The Time', NULL, NULL, 'Pop', NULL, NULL, '1984', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Morris%20Day%20and%20The%20Time/Unknown%20Album/Jungle%20Love.mp3', '100', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Morris Day and The Time/Unknown Album/Jungle Love.mp3', 'library:track:19'),
('27806', 'Shake Your Tailfeather', 'Ray Charles', NULL, NULL, 'Blues', NULL, NULL, NULL, 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/The%20Blues%20Brothers/The%20Definitive%20Collection/18%20Shake%20Your%20Tailfeather%20[feat.%20Ray%20Charles].mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/The Blues Brothers/The Definitive Collection/18 Shake Your Tailfeather [feat. Ray Charles].mp3', 'library:track:20'),
('28944', 'Canned Heat', 'Jamiroquai', NULL, NULL, 'Funk', NULL, NULL, '1999', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Jamiroquai/Unknown%20Album/Canned%20Heat.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Jamiroquai/Unknown Album/Canned Heat.mp3', 'library:track:21'),
('32294', 'Worf''s Revenge (Klingon Rap)', 'Voltaire', NULL, 'Banned on Vulcan', 'Gypsy Rock', NULL, '1', '2001', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Voltaire/Banned%20on%20Vulcan/01%20Worf''s%20Revenge%20(Klingon%20Rap).mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Voltaire/Banned on Vulcan/01 Worf''s Revenge (Klingon Rap).mp3', 'library:track:22'),
('32296', 'The U.S.S. Make-Shit-Up', 'Voltaire', NULL, 'Banned on Vulcan', 'Gypsy Rock', NULL, '2', '2001', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Voltaire/Banned%20on%20Vulcan/02%20The%20U.S.S.%20Make-Shit-Up.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Voltaire/Banned on Vulcan/02 The U.S.S. Make-Shit-Up.mp3', 'library:track:23'),
('32298', 'Screw the Okampa! (I Wanna Go Home)', 'Voltaire', NULL, 'Banned on Vulcan', 'Gypsy Rock', NULL, '4', '2001', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Voltaire/Banned%20on%20Vulcan/04%20Screw%20the%20Okampa!%20(I%20Wanna%20Go%20Home).mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Voltaire/Banned on Vulcan/04 Screw the Okampa! (I Wanna Go Home).mp3', 'library:track:24'),
('32300', 'The Sexy Data Tango', 'Voltaire', NULL, 'Banned on Vulcan', 'Gypsy Rock', NULL, '3', '2001', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Voltaire/Banned%20on%20Vulcan/03%20The%20Sexy%20Data%20Tango.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Voltaire/Banned on Vulcan/03 The Sexy Data Tango.mp3', 'library:track:25'),
('33516', 'Callin'' Up the Pieces [Lyrics Born vs. Average White Band]', 'Party Ben', NULL, NULL, 'Mashup', NULL, NULL, '2007', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Party%20Ben/Unknown%20Album/Callin''%20Up%20the%20Pieces%20%5BLyrics%20Born%20vs.%20Average%20White%20Band%5D.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Party Ben/Unknown Album/Callin'' Up the Pieces [Lyrics Born vs. Average White Band].mp3', 'library:track:26'),
('35064', 'Anthem', 'Rush', NULL, 'Fly By Night', 'Progressive Rock', NULL, '1', '1975', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Rush/Fly%20By%20Night/01%20Anthem.mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Rush/Fly By Night/01 Anthem.mp3', 'library:track:27'),
('35124', 'Conquistador Part 1 ', 'Juno Reactor', NULL, 'Labyrinth', 'Electronic', NULL, '1', '2004', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Juno%20Reactor/Labyrinth/01%20Conquistador%20Part%201.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Juno Reactor/Labyrinth/01 Conquistador Part 1.mp3', 'library:track:28'),
('35152', 'Pistolero', 'Juno Reactor', 'Juno Reactor', 'Shango', 'Electronic', NULL, '1', '2000', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Juno%20Reactor/Shango/01%20Pistolero.mp3', '100', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Juno Reactor/Shango/01 Pistolero.mp3', 'library:track:29'),
('35640', 'High Energy Protons', 'Juno Reactor', NULL, 'Transmissions', 'Electronic', NULL, '1', '1993', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Juno%20Reactor/Transmissions/01%20High%20Energy%20Protons.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Juno Reactor/Transmissions/01 High Energy Protons.mp3', 'library:track:30'),
('35650', 'Jardin De Cecile', 'Juno Reactor', NULL, 'Bible Of Dreams', 'Electronic', NULL, '1', '1997', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Juno%20Reactor/Bible%20Of%20Dreams/01%20Jardin%20De%20Cecile.MP3', NULL, NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Juno Reactor/Bible Of Dreams/01 Jardin De Cecile.MP3', 'library:track:31'),
('35670', 'Guardian Angel', 'Juno Reactor', 'Juno Reactor', 'Beyond The Infinite', 'Electronic', NULL, '1', '1995', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Juno%20Reactor/Beyond%20The%20Infinite/01%20Guardian%20Angel.mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Juno Reactor/Beyond The Infinite/01 Guardian Angel.mp3', 'library:track:32'),
('37488', 'The Look', 'Roxette', NULL, NULL, 'Pop', NULL, NULL, '2007', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Roxette/Unknown%20Album/The%20Look.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Roxette/Unknown Album/The Look.mp3', 'library:track:33'),
('39542', 'How D''ya Like Your Eggs', 'Dean Martin', NULL, NULL, 'Swing', NULL, NULL, '1951', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Dean%20Martin/Unknown%20Album/How%20D''ya%20Like%20Your%20Eggs.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Dean Martin/Unknown Album/How D''ya Like Your Eggs.mp3', 'library:track:34'),
('47882', 'The Weeds Will Prosper', 'Allegaeon', 'Allegaeon', '2008 E.P.', 'Metal', '1', '1', '2008', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Allegaeon/2008%20E.P_/01%20The%20Weeds%20Will%20Prosper.mp3', '100', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Allegaeon/2008 E.P_/01 The Weeds Will Prosper.mp3', 'library:track:35'),
('50134', 'Luciana', 'Juno Reactor', NULL, 'Luciana', 'Electronic', '1', '1', '1994', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Juno%20Reactor/Luciana/01%20Luciana.mp3', NULL, NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Juno Reactor/Luciana/01 Luciana.mp3', 'library:track:36'),
('50136', 'Conga Fury', 'Juno Reactor', 'Juno Reactor', 'Conga Fury (EP)', 'Electronic', NULL, '1', '1996', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Juno%20Reactor/Conga%20Fury%20(EP)/01%20Conga%20Fury.mp3', NULL, NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Juno Reactor/Conga Fury (EP)/01 Conga Fury.mp3', 'library:track:37'),
('50138', 'Magnetic (Robert Liener Remix)', 'Juno Reactor', 'Juno Reactor', 'Conga Fury (EP)', 'Electronic', NULL, '2', '1996', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Juno%20Reactor/Conga%20Fury%20(EP)/02%20Magnetic%20(Robert%20Liener%20Remix).mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Juno Reactor/Conga Fury (EP)/02 Magnetic (Robert Liener Remix).mp3', 'library:track:38'),
('50140', 'Feel The Universe (Kox Box Remix)', 'Juno Reactor', 'Juno Reactor', 'Conga Fury (EP)', 'Electronic', NULL, '3', '1996', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Juno%20Reactor/Conga%20Fury%20(EP)/03%20Feel%20The%20Universe%20(Kox%20Box%20Remix).mp3', NULL, NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Juno Reactor/Conga Fury (EP)/03 Feel The Universe (Kox Box Remix).mp3', 'library:track:39'),
('50142', 'Guardian Angel', 'Juno Reactor', 'Juno Reactor', 'Guardian Angel (EP)', 'Electronic', '1', '1', '1995', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Juno%20Reactor/Guardian%20Angel%20(EP)/01%20Guardian%20Angel.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Juno Reactor/Guardian Angel (EP)/01 Guardian Angel.mp3', 'library:track:40'),
('50146', 'Nitrogen Part 1', 'Juno Reactor', NULL, 'Nitrogen (EP)', 'Electronic', NULL, '1', '2000', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Juno%20Reactor/Nitrogen%20(EP)/01%20Nitrogen%20Part%201.mp3', NULL, NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Juno Reactor/Nitrogen (EP)/01 Nitrogen Part 1.mp3', 'library:track:41'),
('50150', 'Samurai', 'Juno Reactor', NULL, 'Samurai (EP)', 'Electronic', NULL, '1', '1996', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Juno%20Reactor/Samurai%20(EP)/01%20Samurai.mp3', NULL, NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Juno Reactor/Samurai (EP)/01 Samurai.mp3', 'library:track:42'),
('50160', 'Zwara (Sleepwalker)', 'Juno Reactor', NULL, 'Zwara (EP)', 'Electronic', NULL, '1', '2003', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Juno%20Reactor/Zwara%20(EP)/01%20Zwara%20(Sleepwalker).mp3', '100', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Juno Reactor/Zwara (EP)/01 Zwara (Sleepwalker).mp3', 'library:track:43'),
('50204', 'The Cleansing', 'Allegaeon', 'Allegaeon', 'Fragments Of Form And Function', 'Metal', NULL, '1', '2010', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Allegaeon/Fragments%20Of%20Form%20And%20Function/01%20The%20Cleansing.mp3', '100', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Allegaeon/Fragments Of Form And Function/01 The Cleansing.mp3', 'library:track:44'),
('53632', 'Vy Ett Luftslott', 'Kent', NULL, NULL, 'Techno', NULL, NULL, NULL, 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Kent/Unknown%20Album/Vy%20Ett%20Luftslott.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Kent/Unknown Album/Vy Ett Luftslott.mp3', 'library:track:45'),
('59416', 'Behold (God I Am)', 'Allegaeon', 'Allegaeon', 'Formshifter', 'Metal', '1', '1', '2012', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Allegaeon/Formshifter/01%20Behold%20(God%20I%20Am).mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Allegaeon/Formshifter/01 Behold (God I Am).mp3', 'library:track:46'),
('64256', 'Tightrope [feat. Leftfoot]', 'Monae', NULL, NULL, 'R&B', NULL, NULL, NULL, 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Monae/Unknown%20Album/Tightrope%20%5Bfeat.%20Leftfoot%5D.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Monae/Unknown Album/Tightrope [feat. Leftfoot].mp3', 'library:track:47'),
('66176', 'A Passage To Bangkok', 'Rush', NULL, '2112', 'Progressive Rock', '1', '2', '1976', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Rush/2112/02%20A%20Passage%20To%20Bangkok.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Rush/2112/02 A Passage To Bangkok.mp3', 'library:track:48'),
('66178', '2112', 'Rush', NULL, '2112', 'Progressive Rock', '1', '1', '1976', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Rush/2112/01%202112.mp3', '40', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Rush/2112/01 2112.mp3', 'library:track:49'),
('66196', 'Threshold of Perception', 'Allegaeon', 'Allegaeon', 'Elements of the Infinite', 'Metal', '1', '1', '2014', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Allegaeon/Elements%20of%20the%20Infinite/01%20Threshold%20of%20Perception.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Allegaeon/Elements of the Infinite/01 Threshold of Perception.mp3', 'library:track:50'),
('66426', 'COWBOY BEBOP (1)', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Unknown%20Artist/Unknown%20Album/COWBOY%20BEBOP%20(1).mp3', NULL, NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Unknown Artist/Unknown Album/COWBOY BEBOP (1).mp3', 'library:track:51'),
('66838', 'Crystal''s D&D Game', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Unknown%20Artist/Unknown%20Album/Crystal''s%20D&D%20Game.mp3', NULL, NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Unknown Artist/Unknown Album/Crystal''s D&D Game.mp3', 'library:track:52'),
('66914', 'Nine Inch Nails vs. Die Antwoord', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Unknown%20Artist/Unknown%20Album/Nine%20Inch%20Nails%20vs.%20Die%20Antwoord.mp3', NULL, NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Unknown Artist/Unknown Album/Nine Inch Nails vs. Die Antwoord.mp3', 'library:track:53'),
('68152', 'Night Work', 'Scissor Sisters', 'Scissor Sisters', 'Night Work', 'Pop', '1', '1', '2010', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Scissor%20Sisters/Night%20Work/01%20Night%20Work.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Scissor Sisters/Night Work/01 Night Work.mp3', 'library:track:54'),
('72572', 'Aces High', 'Iron Maiden', 'Iron Maiden', 'Powerslave', 'Metal', '1', '1', '1984', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Iron%20Maiden/Powerslave/01%20Aces%20High.mp3', '100', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Iron Maiden/Powerslave/01 Aces High.mp3', 'library:track:55'),
('73032', 'Aces High', 'Steve ''n'' Seagulls', 'Steve ''n'' Seagulls', 'Brothers In Farms', 'Rock', '1', '1', '2016', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Steve%20''n''%20Seagulls/Brothers%20In%20Farms/01%20Aces%20High.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Steve ''n'' Seagulls/Brothers In Farms/01 Aces High.mp3', 'library:track:56'),
('73070', 'Proponent for Sentience I - The Conception', 'Allegaeon', 'Allegaeon', 'Proponent For Sentience', 'Metal', NULL, '1', '2016', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Allegaeon/Proponent%20for%20Sentience/01%20Proponent%20for%20Sentience%20I%20-%20The%20Conception.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Allegaeon/Proponent for Sentience/01 Proponent for Sentience I - The Conception.mp3', 'library:track:57'),
('75864', 'Peace Love & Harmony', 'Rejoice', NULL, NULL, NULL, NULL, NULL, '2008', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Rejoice/Unknown%20Album/Peace%20Love%20&%20Harmony.mp3', NULL, NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Rejoice/Unknown Album/Peace Love & Harmony.mp3', 'library:track:58'),
('75882', 'Everybody Dance Now', 'C+C Music Factory', NULL, NULL, 'Pop', NULL, NULL, NULL, 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/C+C%20Music%20Factory/Unknown%20Album/Everybody%20Dance%20Now.mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/C+C Music Factory/Unknown Album/Everybody Dance Now.mp3', 'library:track:59'),
('79822', 'Parthenogenesis', 'Allegaeon', 'Allegaeon', 'Apoptosis', 'Metal', '1', '1', '2019', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Allegaeon/Apoptosis/01%20Parthenogenesis.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Allegaeon/Apoptosis/01 Parthenogenesis.mp3', 'library:track:60'),
('81200', 'In Flanders Fields', 'Allegaeon', 'Allegaeon', 'Concerto in Dm', 'Metal', '1', '2', '2020', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Allegaeon/Concerto%20in%20Dm/02%20In%20Flanders%20Fields.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Allegaeon/Concerto in Dm/02 In Flanders Fields.mp3', 'library:track:61'),
('9161', 'Roundabout', 'Allegaeon', 'Allegaeon', '', 'Metal', '100', '0', '2019', '0', '0', 'file:///home/pi/music/Allegaeon/Unknown%20Album/Roundabout.mp3', '/home/pi/music/Allegaeon/Unknown Album/Roundabout.mp3', 'library:track:9161'),
('9160', 'Iridescent', 'Allegaeon', 'Allegaeon', NULL, 'Progressive Metal', '80', '0', '2024', '0', '0', 'file:///home/pi/music/Allegaeon/Unknown%20Album/Iridescent.mp3', '/home/pi/music/Allegaeon/Unknown Album/Iridescent.mp3', 'library:track:9160'),
('81274', 'Concerto in Dm', 'Allegaeon', 'Allegaeon', 'Concerto in Dm', 'Metal', '1', '1', '2020', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Allegaeon/Concerto%20in%20Dm/01%20Concerto%20in%20Dm.mp3', '100', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Allegaeon/Concerto in Dm/01 Concerto in Dm.mp3', 'library:track:62'),
('83074', 'Please Don''t Go', 'KWS', NULL, NULL, 'Dance', NULL, NULL, NULL, 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/KWS/Unknown%20Album/Please%20Don''t%20Go.mp3', '60', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/KWS/Unknown Album/Please Don''t Go.mp3', 'library:track:63'),
('29332', 'This Apparatus Must Be Unearthed', 'The Mars Volta', NULL, NULL, 'Progressive Rock', NULL, NULL, '2003', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/The%20Mars%20Volta/Unknown%20Album/This%20Apparatus%20Must%20Be%20Unearthed.mp3', '100', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/The Mars Volta/Unknown Album/This Apparatus Must Be Unearthed.mp3', 'library:track:64'),
('29344', 'Inertiatic ESP', 'The Mars Volta', NULL, NULL, 'Progressive Rock', NULL, NULL, '2003', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/The%20Mars%20Volta/Unknown%20Album/Inertiatic%20ESP.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/The Mars Volta/Unknown Album/Inertiatic ESP.mp3', 'library:track:65'),
('20224', 'Flowers On The Wall', 'The Startler Brothers', NULL, 'Pulp Fiction', 'Soundtrack', NULL, '13', '1965', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Compilations/Pulp%20Fiction/13%20Flowers%20On%20The%20Wall.mp3', '100', '1', '/Users/lukifer/Music/iTunes/iTunes Media/Music/Compilations/Pulp Fiction/13 Flowers On The Wall.mp3', 'library:track:66'),
('60012', 'Transformers', 'Powerglove', 'Powerglove', 'Saturday Morning Apocalypse', 'Metal', '1', '6', '2010', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Powerglove/Saturday%20Morning%20Apocalypse/06%20Transformers.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Powerglove/Saturday Morning Apocalypse/06 Transformers.mp3', 'library:track:67'),
('99004', 'Streets of 2043', 'Power Glove', 'Power Glove', 'EP I', 'Synthwave', '1', '1', '2012', 'file:///Users/lukifer/Music/iTunes/iTunes%20Media/Music/Power%20Glove/EP%20I/01%20Streets%20of%202043.mp3', '80', NULL, '/Users/lukifer/Music/iTunes/iTunes Media/Music/Power Glove/EP I/01 Streets of 2043.mp3', 'library:track:68');

INSERT INTO "albums" ("album_id", "name", "artist", "uri", "track_count") VALUES
('7575408904798802216', 'Concerto in Dm', 'Allegaeon', 'library:album:7575408904798802216', '2'),
('6813529232236168725', 'Unplugged In New York', 'Nirvana', 'library:album:6813529232236168725', '14'),
('7277215824476933515', 'Conga Fury (EP)', 'Juno Reactor', 'library:album:7277215824476933515', '3'),
('1629224025376042287', 'Banned on Vulcan', 'Voltaire', 'library:album:1629224025376042287', '4');

INSERT INTO "vox_albums" ("id", "sentence", "album", "artist", "album_id", "uri") VALUES
('274', 'banned on vulcan', 'Banned on Vulcan', 'Voltaire', '1', 'library:album:1'),
('275', 'banned on vulcan by voltaire', 'Banned on Vulcan', 'Voltaire', '1', 'library:album:1');

INSERT INTO "vox_artists" ("id", "sentence", "artist", "artist_id", "uri") VALUES
('47', 'aha', 'A-Ha', '1', 'library:artist:1'),
('64', 'allegaeon', 'Allegaeon', '2', 'library:artist:2'),
('689', 'juno reactor', 'Juno Reactor', '3', 'library:artist:3'),
('930', 'nirvana', 'Nirvana', '4', 'library:artist:4'),
('1116', 'power glove', 'Power Glove', '5', 'library:artist:5'),
('1117', 'power glove', 'Powerglove', '6', 'library:artist:6');

INSERT INTO "vox_genres" ("id", "sentence", "genre") VALUES
('11', 'blues', 'Blues'),
('105', 'progressive rock', 'Progressive Rock'),
('128', 'swing', 'Swing');

INSERT INTO "vox_playlists" ("id", "sentence", "playlist_id") VALUES
('19', 'danse', '407288');

INSERT INTO "vox_tracks" ("id", "sentence", "track_id") VALUES
('12121', 'aces high', '72572'),
('12122', 'aces high by iron maiden', '72572'),
('12273', 'aces high', '73032'),
('12274', 'aces high by steve and seagulls', '73032');
