// Interview content (researcher-led, read aloud; the researcher clicks the answers).
// Order (supervisor feedback 2026-12-21): open questions first, then the scales, then the debrief, then scales that
// may mention the study, then background questions about games and chore apps last.
// Nothing before the debrief may name sensors, Done buttons, automatic detection or the research question.
// Keep item ids stable: the analysis and the database use them. Wording changes go here only.
// Every text is { en, nl }. The Dutch scale items are this study's own translation (not a validated version).
// No secrets in this file (public repo).

window.SURVEY_SCALES = {
  // UES-SF (O'Brien, Cairns & Hall, 2018): 1-5.
  ues: {
    values: [1, 2, 3, 4, 5],
    labels: {
      en: ["Strongly disagree", "Disagree", "Neither agree nor disagree", "Agree", "Strongly agree"],
      nl: ["Helemaal oneens", "Oneens", "Niet eens, niet oneens", "Eens", "Helemaal eens"]
    }
  },
  // PXI (Vanden Abeele et al., 2020): 7 points coded -3..+3.
  pxi: {
    values: [-3, -2, -1, 0, 1, 2, 3],
    labels: {
      en: ["Strongly disagree", "Disagree", "Somewhat disagree", "Neither agree nor disagree", "Somewhat agree", "Agree", "Strongly agree"],
      nl: ["Helemaal oneens", "Oneens", "Een beetje oneens", "Niet eens, niet oneens", "Een beetje eens", "Eens", "Helemaal eens"]
    }
  },
  // IMI (Ryan, 1982) and the own connection items: 1-7, anchors on 1, 4 and 7.
  true7: {
    values: [1, 2, 3, 4, 5, 6, 7],
    labels: {
      en: ["Not at all true", "", "", "Somewhat true", "", "", "Very true"],
      nl: ["Helemaal niet waar", "", "", "Een beetje waar", "", "", "Helemaal waar"]
    },
    numbered: true
  },
  // After the debrief: 1-7 agreement.
  agree7: {
    values: [1, 2, 3, 4, 5, 6, 7],
    labels: {
      en: ["Strongly disagree", "", "", "Neither agree nor disagree", "", "", "Strongly agree"],
      nl: ["Helemaal oneens", "", "", "Niet eens, niet oneens", "", "", "Helemaal eens"]
    },
    numbered: true
  }
};

// Follow-up questions the researcher can use anywhere (shown under open questions).
window.SURVEY_PROBES = {
  en: "Can you tell me more? · What do you mean by that? · Can you give an example?",
  nl: "Kan je daar meer over vertellen? · Wat bedoel je daarmee? · Heb je een voorbeeld?"
};

window.SURVEY_FORMS = {
  // The whole interview, right after the free-choice period.
  main: {
    title: "Interview",
    welcome: {
      en: "Read the participant the first line of each page. Click what they answer; if an answer is unclear, ask for more and add a note. " +
          "Do not mention sensors, Done buttons, automatic detection or what the study is about before the debrief page.",
      nl: "Lees de deelnemer de eerste regel van elke pagina voor. Klik aan wat die antwoordt; is een antwoord onduidelijk, vraag dan door en noteer het. " +
          "Vermeld sensoren, Done-knoppen, automatische detectie of het onderwerp van het onderzoek niet vóór de debriefing."
    },
    pages: [
      {
        id: "open", title: { en: "1. Open questions", nl: "1. Open vragen" },
        say: {
          en: "First I'd like to hear in your own words how it went. There are no right or wrong answers.",
          nl: "Eerst hoor ik graag in je eigen woorden hoe het ging. Er zijn geen juiste of foute antwoorden."
        },
        note: "Type key words and quotes. Let them talk; use the follow-up questions when an answer is short.",
        items: [
          { id: "open_overall", type: "text", optional: true,
            text: { en: "How was it? Tell me about the last half hour.", nl: "Hoe was het? Vertel eens over het voorbije halfuur." } },
          { id: "open_end", type: "text", optional: true,
            text: { en: "What did you do at the end, when you were on your own? Why?", nl: "Wat deed je op het einde, toen je alleen was? Waarom?" } },
          { id: "open_finish", type: "text", optional: true,
            text: { en: "What did you notice when you finished a task?", nl: "Wat merkte je als je een taak af had?" } },
          { id: "open_keep", type: "text", optional: true,
            text: { en: "What would make you keep playing?", nl: "Wat zou ervoor zorgen dat je blijft spelen?" } }
        ]
      },
      {
        id: "ues", title: { en: "2. About the game (1 of 4)", nl: "2. Over het spel (1 van 4)" }, scale: "ues",
        say: {
          en: "I'll read some statements about the game. For each one, tell me: strongly disagree, disagree, neither, agree or strongly agree.",
          nl: "Ik lees enkele uitspraken over het spel voor. Zeg telkens: helemaal oneens, oneens, niet eens niet oneens, eens of helemaal eens."
        },
        items: [
          { id: "ues_fa1", text: { en: "I lost myself in this experience.", nl: "Ik verloor mezelf in deze ervaring." } },
          { id: "ues_fa2", text: { en: "The time I spent playing this game just slipped away.", nl: "De tijd die ik aan dit spel besteedde, vloog voorbij." } },
          { id: "ues_fa3", text: { en: "I was absorbed in this experience.", nl: "Ik werd helemaal opgeslorpt door deze ervaring." } },
          { id: "ues_pu1", reverse: true, text: { en: "I felt frustrated while playing this game.", nl: "Ik voelde me gefrustreerd tijdens het spelen van dit spel." } },
          { id: "ues_pu2", reverse: true, text: { en: "I found this game confusing to use.", nl: "Ik vond dit spel verwarrend om te gebruiken." } },
          { id: "ues_pu3", reverse: true, text: { en: "Playing this game was taxing.", nl: "Dit spel spelen was belastend." } },
          { id: "ues_ae1", text: { en: "This game was attractive.", nl: "Dit spel was aantrekkelijk." } },
          { id: "ues_ae2", text: { en: "This game was aesthetically appealing.", nl: "Dit spel zag er mooi uit." } },
          { id: "ues_ae3", text: { en: "This game appealed to my senses.", nl: "Dit spel sprak mijn zintuigen aan." } },
          { id: "ues_rw1", text: { en: "Playing this game was worthwhile.", nl: "Dit spel spelen was de moeite waard." } },
          { id: "ues_rw2", text: { en: "My experience was rewarding.", nl: "Mijn ervaring was belonend." } },
          { id: "ues_rw3", text: { en: "I felt interested in this experience.", nl: "Deze ervaring interesseerde me." } }
        ]
      },
      {
        id: "pxi", title: { en: "2. About the game (2 of 4)", nl: "2. Over het spel (2 van 4)" }, scale: "pxi",
        say: {
          en: "A few more statements. Now there are seven answers: strongly disagree, disagree, somewhat disagree, neither, somewhat agree, agree, strongly agree.",
          nl: "Nog enkele uitspraken. Nu zijn er zeven antwoorden: helemaal oneens, oneens, een beetje oneens, niet eens niet oneens, een beetje eens, eens, helemaal eens."
        },
        items: [
          { id: "pxi_imm1", text: { en: "I was immersed in the game.", nl: "Ik ging helemaal op in het spel." } },
          { id: "pxi_imm2", text: { en: "I was fully focused on the game.", nl: "Ik was volledig gefocust op het spel." } },
          { id: "pxi_imm3", text: { en: "I was no longer aware of my surroundings while I was playing.", nl: "Tijdens het spelen was ik me niet meer bewust van mijn omgeving." } },
          { id: "pxi_mas1", text: { en: "I felt capable while playing the game.", nl: "Ik voelde me bekwaam tijdens het spelen." } },
          { id: "pxi_mas2", text: { en: "I felt I was good at playing this game.", nl: "Ik had het gevoel dat ik goed was in dit spel." } },
          { id: "pxi_mas3", text: { en: "I felt a sense of mastery playing this game.", nl: "Ik had het gevoel dat ik dit spel onder de knie had." } }
        ]
      },
      {
        id: "imi", title: { en: "2. About the game (3 of 4)", nl: "2. Over het spel (3 van 4)" }, scale: "true7",
        say: {
          en: "Now tell me how true each statement is for you, from 1, not at all true, to 7, very true.",
          nl: "Zeg nu hoe waar elke uitspraak voor jou is, van 1, helemaal niet waar, tot 7, helemaal waar."
        },
        items: [
          { id: "imi_c1", text: { en: "I think I am pretty good at this game.", nl: "Ik denk dat ik vrij goed ben in dit spel." } },
          { id: "imi_c2", text: { en: "I think I did pretty well at this game, compared to other players.", nl: "Ik denk dat ik het vrij goed deed in dit spel, vergeleken met andere spelers." } },
          { id: "imi_c3", text: { en: "After playing this game for a while, I felt pretty competent.", nl: "Na een tijdje spelen voelde ik me vrij bekwaam." } },
          { id: "imi_c4", text: { en: "I am satisfied with my performance in this game.", nl: "Ik ben tevreden over hoe ik het deed in dit spel." } },
          { id: "imi_c5", text: { en: "I was pretty skilled at this game.", nl: "Ik was vrij handig in dit spel." } },
          { id: "imi_c6", reverse: true, text: { en: "This was a game that I couldn't do very well.", nl: "Dit was een spel dat ik niet zo goed kon." } }
        ]
      },
      {
        id: "con", title: { en: "2. About the game (4 of 4)", nl: "2. Over het spel (4 van 4)" }, scale: "true7",
        say: {
          en: "The last three, again from 1, not at all true, to 7, very true.",
          nl: "De laatste drie, opnieuw van 1, helemaal niet waar, tot 7, helemaal waar."
        },
        items: [
          { id: "con1", text: { en: "I felt my actions in the room caused what happened in the game.", nl: "Ik had het gevoel dat wat ik in de kamer deed, zorgde voor wat er in het spel gebeurde." } },
          { id: "con2", text: { en: "The room and the game felt like one activity.", nl: "De kamer en het spel voelden als één activiteit." } },
          { id: "con3", text: { en: "The game noticed what I did in the room.", nl: "Het spel merkte op wat ik in de kamer deed." } }
        ]
      },
      {
        id: "debrief", title: { en: "3. Debrief", nl: "3. Debriefing" },
        say: {
          en: "Thank you. Now I can tell you what this study is about.",
          nl: "Bedankt. Nu kan ik je vertellen waarover dit onderzoek gaat."
        },
        script: {
          en: [
            "This study compares two versions of the same game. In one version, small sensors in the room (on the cupboard doors, the fridge and the vacuum's plug) noticed your tasks by themselves. In the other version, you ticked every task off yourself with a Done button, on the tablet or on the phone.",
            "You played the version with [sensors / Done buttons].",
            "I want to find out whether tasks feel more rewarding and get done more often when the house notices them. I didn't tell you before, because knowing it could change how you play.",
            "Do you have any questions so far?"
          ],
          nl: [
            "Dit onderzoek vergelijkt twee versies van hetzelfde spel. In de ene versie merkten kleine sensoren in de kamer (op de kastdeuren, de koelkast en de stekker van de stofzuiger) je taken vanzelf op. In de andere versie vinkte je elke taak zelf af met een Done-knop, op de tablet of op de gsm.",
            "Jij speelde de versie met [sensoren / Done-knoppen].",
            "Ik wil weten of taken meer voldoening geven en vaker gebeuren als het huis ze opmerkt. Ik vertelde dit niet op voorhand, omdat het kan veranderen hoe je speelt.",
            "Heb je al vragen?"
          ]
        },
        items: [
          { id: "debrief_given", type: "check", text: { en: "Debrief given", nl: "Debriefing gegeven" } }
        ]
      },
      {
        id: "post", title: { en: "4. Now that you know", nl: "4. Nu je het weet" }, scale: "agree7",
        say: {
          en: "Now that you know what it is about, a few last statements, from 1, strongly disagree, to 7, strongly agree.",
          nl: "Nu je weet waarover het gaat, nog enkele uitspraken, van 1, helemaal oneens, tot 7, helemaal eens."
        },
        items: [
          { id: "post_guess", text: { en: "Before you told me, I had already guessed what this study was about.", nl: "Voor je het vertelde, had ik al door waarover dit onderzoek ging." } },
          { id: "post_phone", text: { en: "If I had to tick off my chores in an app on my phone, I might not use it.", nl: "Als ik mijn taken in een app op mijn gsm moest afvinken, zou ik het misschien niet gebruiken." } },
          { id: "post_prefer", text: { en: "I would rather have the house notice my chores than tick them off myself.", nl: "Ik heb liever dat het huis mijn taken opmerkt dan dat ik ze zelf afvink." } },
          { id: "post_home", text: { en: "I would use a game like this at home.", nl: "Ik zou zo'n spel thuis gebruiken." } },
          { id: "post_open", type: "text", optional: true,
            text: { en: "Is there anything you'd like to add, now that you know what the study is about?", nl: "Wil je nog iets toevoegen, nu je weet waarover het onderzoek gaat?" } }
        ]
      },
      {
        id: "background", title: { en: "5. About you", nl: "5. Over jou" },
        say: {
          en: "To finish, a few short questions about you. Your answers are stored under your participant number only.",
          nl: "Tot slot nog enkele korte vragen over jou. Je antwoorden worden alleen onder je deelnemersnummer bewaard."
        },
        items: [
          { id: "age", type: "number", min: 16, max: 99, suffix: { en: "years", nl: "jaar" },
            text: { en: "How old are you?", nl: "Hoe oud ben je?" } },
          { id: "gaming_hours", type: "choice",
            text: { en: "How many hours per week do you play video games?", nl: "Hoeveel uur per week speel je videogames?" },
            options: [
              { v: "0", en: "0", nl: "0" },
              { v: "Less than 1", en: "Less than 1", nl: "Minder dan 1" },
              { v: "1 to 3", en: "1 to 3", nl: "1 tot 3" },
              { v: "4 to 7", en: "4 to 7", nl: "4 tot 7" },
              { v: "8 to 14", en: "8 to 14", nl: "8 tot 14" },
              { v: "15 or more", en: "15 or more", nl: "15 of meer" }
            ] },
          { id: "chores_freq", type: "choice",
            text: { en: "How often do you do household chores at home?", nl: "Hoe vaak doe je thuis huishoudelijke taken?" },
            options: [
              { v: "Never", en: "Never", nl: "Nooit" },
              { v: "Less than once a week", en: "Less than once a week", nl: "Minder dan één keer per week" },
              { v: "About once a week", en: "About once a week", nl: "Ongeveer één keer per week" },
              { v: "Several times a week", en: "Several times a week", nl: "Meerdere keren per week" },
              { v: "Every day", en: "Every day", nl: "Elke dag" }
            ] },
          { id: "chore_app", type: "choice",
            text: { en: "Have you ever used an app to keep track of chores or to-dos (for example Habitica, Sweepy, OurHome or Todoist)?",
                    nl: "Heb je ooit een app gebruikt om taken of to-do's bij te houden (bijvoorbeeld Habitica, Sweepy, OurHome of Todoist)?" },
            options: [
              { v: "Never", en: "Never", nl: "Nooit" },
              { v: "Tried it", en: "Tried one once or twice", nl: "Eens of twee keer geprobeerd" },
              { v: "Used it for a while", en: "Used one for a while", nl: "Een tijd gebruikt" },
              { v: "Use one now", en: "I use one now", nl: "Ik gebruik er nu een" }
            ] },
          { id: "chore_app_note", type: "text", optional: true,
            text: { en: "If so: which one, and why did you (stop) use it?", nl: "Zo ja: welke, en waarom gebruik(te) je ze (niet meer)?" } }
        ]
      }
    ]
  }
};

// Scale scores, as in A4 section 6 ("Score the questionnaires"): reverse PU (6 - x) and IMI (R) (8 - x),
// average per scale, skip missing items (a scale with more than one missing item stays empty).
// The post-debrief items are single items and are not scored here.
window.SURVEY_SCORING = [
  { id: "ues_fa", items: ["ues_fa1", "ues_fa2", "ues_fa3"] },
  { id: "ues_pu", items: ["ues_pu1", "ues_pu2", "ues_pu3"], reverseFrom: 6 },
  { id: "ues_ae", items: ["ues_ae1", "ues_ae2", "ues_ae3"] },
  { id: "ues_rw", items: ["ues_rw1", "ues_rw2", "ues_rw3"] },
  { id: "pxi_immersion", items: ["pxi_imm1", "pxi_imm2", "pxi_imm3"] },
  { id: "pxi_mastery", items: ["pxi_mas1", "pxi_mas2", "pxi_mas3"] },
  { id: "imi_competence", items: ["imi_c1", "imi_c2", "imi_c3", "imi_c4", "imi_c5", "imi_c6"], reverse: ["imi_c6"], reverseFrom: 8 },
  { id: "connection", items: ["con1", "con2", "con3"] }
];
