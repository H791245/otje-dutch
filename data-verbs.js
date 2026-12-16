// Irregular verbs (onregelmatige werkwoorden), most common first; each 20 lines is one batch.
// infinitive; past singular; past plural; participle; auxiliary; english      "|" separates accepted alternatives
window.VERBS = `
zijn;was;waren;geweest;is;to be
hebben;had;hadden;gehad;heeft;to have
gaan;ging;gingen;gegaan;is;to go
komen;kwam;kwamen;gekomen;is;to come
doen;deed;deden;gedaan;heeft;to do
zien;zag;zagen;gezien;heeft;to see
zeggen;zei;zeiden;gezegd;heeft;to say
kunnen;kon;konden;gekund;heeft;to be able to
moeten;moest;moesten;gemoeten;heeft;to have to
willen;wilde|wou;wilden|wouden;gewild;heeft;to want
mogen;mocht;mochten;gemogen|gemoogd;heeft;to be allowed to
eten;at;aten;gegeten;heeft;to eat
drinken;dronk;dronken;gedronken;heeft;to drink
slapen;sliep;sliepen;geslapen;heeft;to sleep
lopen;liep;liepen;gelopen;heeft/is;to walk
nemen;nam;namen;genomen;heeft;to take
geven;gaf;gaven;gegeven;heeft;to give
krijgen;kreeg;kregen;gekregen;heeft;to get
weten;wist;wisten;geweten;heeft;to know (a fact)
vinden;vond;vonden;gevonden;heeft;to find
kopen;kocht;kochten;gekocht;heeft;to buy
lezen;las;lazen;gelezen;heeft;to read
schrijven;schreef;schreven;geschreven;heeft;to write
spreken;sprak;spraken;gesproken;heeft;to speak
kijken;keek;keken;gekeken;heeft;to look, watch
blijven;bleef;bleven;gebleven;is;to stay
staan;stond;stonden;gestaan;heeft;to stand
zitten;zat;zaten;gezeten;heeft;to sit
liggen;lag;lagen;gelegen;heeft;to lie (down)
rijden;reed;reden;gereden;heeft/is;to drive, ride
beginnen;begon;begonnen;begonnen;is;to begin
brengen;bracht;brachten;gebracht;heeft;to bring
denken;dacht;dachten;gedacht;heeft;to think
helpen;hielp;hielpen;geholpen;heeft;to help
vragen;vroeg;vroegen;gevraagd;heeft;to ask
worden;werd;werden;geworden;is;to become
houden;hield;hielden;gehouden;heeft;to hold, keep
laten;liet;lieten;gelaten;heeft;to let, leave
roepen;riep;riepen;geroepen;heeft;to call, shout
vallen;viel;vielen;gevallen;is;to fall
zoeken;zocht;zochten;gezocht;heeft;to search
verkopen;verkocht;verkochten;verkocht;heeft;to sell
vergeten;vergat;vergaten;vergeten;is/heeft;to forget
begrijpen;begreep;begrepen;begrepen;heeft;to understand
verliezen;verloor;verloren;verloren;heeft/is;to lose
winnen;won;wonnen;gewonnen;heeft;to win
zingen;zong;zongen;gezongen;heeft;to sing
zwemmen;zwom;zwommen;gezwommen;heeft/is;to swim
vliegen;vloog;vlogen;gevlogen;heeft/is;to fly
sluiten;sloot;sloten;gesloten;heeft;to close
kiezen;koos;kozen;gekozen;heeft;to choose
dragen;droeg;droegen;gedragen;heeft;to wear, carry
trekken;trok;trokken;getrokken;heeft;to pull
slaan;sloeg;sloegen;geslagen;heeft;to hit
sterven;stierf;stierven;gestorven;is;to die
breken;brak;braken;gebroken;heeft/is;to break
steken;stak;staken;gestoken;heeft;to stick, sting
stelen;stal;stalen;gestolen;heeft;to steal
treffen;trof;troffen;getroffen;heeft;to hit, meet
snijden;sneed;sneden;gesneden;heeft;to cut
bijten;beet;beten;gebeten;heeft;to bite
rijzen;rees;rezen;gerezen;is;to rise (dough, sun)
lijken;leek;leken;geleken;heeft;to seem, resemble
schijnen;scheen;schenen;geschenen;heeft;to shine, seem
stijgen;steeg;stegen;gestegen;is;to rise, climb
wijzen;wees;wezen;gewezen;heeft;to point
zwijgen;zweeg;zwegen;gezwegen;heeft;to keep silent
lijden;leed;leden;geleden;heeft;to suffer
glijden;gleed;gleden;gegleden;heeft/is;to slide
bieden;bood;boden;geboden;heeft;to offer
genieten;genoot;genoten;genoten;heeft;to enjoy
gieten;goot;goten;gegoten;heeft;to pour
schieten;schoot;schoten;geschoten;heeft;to shoot
ruiken;rook;roken;geroken;heeft;to smell
buigen;boog;bogen;gebogen;heeft;to bend
duiken;dook;doken;gedoken;heeft/is;to dive
kruipen;kroop;kropen;gekropen;heeft/is;to crawl
vriezen;vroor;vroren;gevroren;heeft;to freeze
liegen;loog;logen;gelogen;heeft;to tell a lie
binden;bond;bonden;gebonden;heeft;to tie
dwingen;dwong;dwongen;gedwongen;heeft;to force
klimmen;klom;klommen;geklommen;heeft/is;to climb
klinken;klonk;klonken;geklonken;heeft;to sound
springen;sprong;sprongen;gesprongen;heeft/is;to jump
zenden;zond;zonden;gezonden;heeft;to send
zinken;zonk;zonken;gezonken;is;to sink
gelden;gold;golden;gegolden;heeft;to be valid
bewegen;bewoog;bewogen;bewogen;heeft;to move
wegen;woog;wogen;gewogen;heeft;to weigh
vangen;ving;vingen;gevangen;heeft;to catch
hangen;hing;hingen;gehangen;heeft;to hang
graven;groef;groeven;gegraven;heeft;to dig
varen;voer;voeren;gevaren;heeft/is;to sail
lachen;lachte;lachten;gelachen;heeft;to laugh
bakken;bakte;bakten;gebakken;heeft;to bake, fry
wassen;waste;wasten;gewassen;heeft;to wash
heten;heette;heetten;geheten;heeft;to be called
werpen;wierp;wierpen;geworpen;heeft;to throw
besluiten;besloot;besloten;besloten;heeft;to decide
ontvangen;ontving;ontvingen;ontvangen;heeft;to receive
`.trim().split("\n").map(l => {
  const [inf, past, plural, part, aux, en] = l.split(";");
  return { inf, past, plural, part, aux, en };
});
