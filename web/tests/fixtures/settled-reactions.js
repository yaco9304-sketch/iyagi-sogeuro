// Final visible plate, book, reader, confirmed path, resulting scene and optional film.
const rabbit = 'palace-draft-v4', family = 'honggildong-v3', prince = 'happy-prince-v1';
const school = 'everlasting-shirt-v1', clothes = 'emperor-clothes-v1';
const coast = 'liver quote escort mission confirm scope rabbit-water ';
const morning = 'hurt comfort reason wish stay ask-shelter offer stay expel leave-status';
const household = 'wish comfort reason relay-father ask-sorry threat stay sit ask-shelter offer stay hear stay-again ';
const winter = 'request question explain decline bird tell hope ';
const departure = 'wish rule reason threat stay tell safe-tell thanks temple ';
export const settledReactions = [
 ['turtle-speaks',rabbit,0,'ask-need distinguish','need-answer'],
 ['turtle-bows',rabbit,0,'liver check','answer'],
 ['turtle-looks-up',rabbit,0,'ask question','clarify','turtle-hears'],
 ['shore-foam',rabbit,0,coast+'turtle-water','shore'],
 ['shore-footprints',rabbit,0,coast+'turtle-sand','shore'],
 ['dawn-son',family,1,morning,'permission'],
 ['dawn-father',family,0,morning+' safe-tell','farewell'],
 ['brother-reply',family,0,household+'allow','household-gildong'],
 ['father-study',family,0,household+'talk','household-gildong'],
 ['father-lowers',family,0,'wish rule','reply','father-rule'],
 ['mother-inclines',family,0,'wish rule reason relay-father ask-rule','gildong-mother-answer','mother-listens'],
 ['wick-mother',family,0,'wish rule reason keep-word wait','gildong-mother-answer','mother-waits'],
 ['gildong-room',family,1,'wish rule reason keep-word','mother-quiet'],
 ['lamp-pause',family,0,'wish rule reason threat why limit space','gildong-mother-decision'],
 ['mother-stay',family,0,'wish rule reason threat why threat stay','gildong-mother-decision'],
 ['grain-cart',family,0,departure+'granary','granary'],
 ['gate-notice',family,0,departure+'granary share post wait','next-step'],
 ['gate-bare',family,0,departure+'granary share nameless wait','next-step'],
 ['father-dusk',family,1,departure+'watch','father-rumor'],
 ['swallow-route',prince,0,'ask tell','ruby-again','swallow-route'],
 ['ruby-breeze',prince,1,'request accept deliver thimble fan','ruby-report'],
 ['match-lane',prince,1,'request accept deliver fan report stay request-tell deliver detail heard stay request deliver detail','match-prince-reply'],
 ['last-jewel',prince,1,'request accept deliver fan report stay request-tell deliver detail heard stay request deliver wait','match-return'],
 ['gold-return',prince,1,'request accept deliver fan report stay request-tell deliver detail heard stay request deliver detail urge-leave stay tell report-back give return','gold-return'],
 ['reed-companions',prince,1,winter+'companions tell hear-journey','spring-choice'],
 ['reed-landmark',prince,1,winter+'landmark tell hear-journey','spring-choice'],
 ['school-listen',school,0,'ask shoes tell listen','today'],
 ['shirt-step',school,1,'ask show-movement','teacher-movement'],
 ['jacket-offer',school,1,'ask show-movement join propose','participation-response'],
 ['winter-yard',school,1,'greet fire private listen invite-line pass ask-tell limit','last'],
 ['shirt-silence',school,1,'greet fire private listen invite-line pass ask-invite neighbors heard','last'],
 ['shirt-gift',school,0,'quiet shoes shoes tell question mother ask-tell','next-explain'],
 ['welcome-changnam',school,0,'ask shoes tell listen invite-line pass','tomorrow','make-room'],
 ['royal-return',clothes,0,'ask','report'],
 ['king-asks',clothes,0,'look uncertain question','question'],
 ['king-considers',clothes,0,'look compare plan','minister-plan'],
 ['minister-at-loom',clothes,1,'separate-notes both compare inspect check witness heard','inspection-decision'],
 ['street-sleeve',clothes,0,'look truth inspect praise to-crowd','street-listener'],
 ['minister-news',clothes,1,'look truth inspect praise to-king','king-rumor','minister']
];
