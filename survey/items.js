// Questionnaire content: copied from the experiment design (A4, section 1.3 and the intro step).
// Keep item ids stable: the analysis and the database use them. Wording changes go here only.
// No secrets in this file (public repo).

window.SURVEY_SCALES = {
  // UES-SF (O'Brien, Cairns & Hall, 2018): 1-5.
  ues: {
    values: [1, 2, 3, 4, 5],
    labels: ["Strongly disagree", "Disagree", "Neither agree nor disagree", "Agree", "Strongly agree"]
  },
  // PXI (Vanden Abeele et al., 2020): 7 points coded -3..+3. Participants see words, not numbers.
  pxi: {
    values: [-3, -2, -1, 0, 1, 2, 3],
    labels: ["Strongly disagree", "Disagree", "Somewhat disagree", "Neither agree nor disagree",
             "Somewhat agree", "Agree", "Strongly agree"]
  },
  // IMI (Ryan, 1982) and the own connection items: 1-7, anchors on 1, 4 and 7.
  true7: {
    values: [1, 2, 3, 4, 5, 6, 7],
    labels: ["Not at all true", "", "", "Somewhat true", "", "", "Very true"],
    numbered: true
  }
};

window.SURVEY_FORMS = {
  // Filled in during the intro, before playing.
  background: {
    title: "Before we start",
    pages: [
      {
        id: "background",
        title: "About you",
        intro: "A few short questions. Your answers are stored under your participant number only.",
        items: [
          { id: "age", type: "number", text: "How old are you?", min: 16, max: 99, suffix: "years" },
          { id: "gaming_hours", type: "choice", text: "How many hours per week do you play video games?",
            options: ["0", "Less than 1", "1 to 3", "4 to 7", "8 to 14", "15 or more"] },
          { id: "chores_freq", type: "choice", text: "How often do you do household chores at home?",
            options: ["Never", "Less than once a week", "About once a week", "Several times a week", "Every day"] }
        ]
      }
    ]
  },

  // Filled in right after the free-choice period, before the debrief.
  main: {
    title: "Questionnaire",
    welcome: "Thanks for playing! Please answer the questions about the game you just played. " +
             "There are no right or wrong answers: we are interested in your own experience. It takes about 5 minutes.",
    pages: [
      {
        id: "ues", title: "Part 1 of 5", scale: "ues",
        intro: "How much do you agree with each statement about this game?",
        items: [
          { id: "ues_fa1", text: "I lost myself in this experience." },
          { id: "ues_fa2", text: "The time I spent playing this game just slipped away." },
          { id: "ues_fa3", text: "I was absorbed in this experience." },
          { id: "ues_pu1", text: "I felt frustrated while playing this game.", reverse: true },
          { id: "ues_pu2", text: "I found this game confusing to use.", reverse: true },
          { id: "ues_pu3", text: "Playing this game was taxing.", reverse: true },
          { id: "ues_ae1", text: "This game was attractive." },
          { id: "ues_ae2", text: "This game was aesthetically appealing." },
          { id: "ues_ae3", text: "This game appealed to my senses." },
          { id: "ues_rw1", text: "Playing this game was worthwhile." },
          { id: "ues_rw2", text: "My experience was rewarding." },
          { id: "ues_rw3", text: "I felt interested in this experience." }
        ]
      },
      {
        id: "pxi", title: "Part 2 of 5", scale: "pxi",
        intro: "How much do you agree with each statement?",
        items: [
          { id: "pxi_imm1", text: "I was immersed in the game." },
          { id: "pxi_imm2", text: "I was fully focused on the game." },
          { id: "pxi_imm3", text: "I was no longer aware of my surroundings while I was playing." },
          { id: "pxi_mas1", text: "I felt capable while playing the game." },
          { id: "pxi_mas2", text: "I felt I was good at playing this game." },
          { id: "pxi_mas3", text: "I felt a sense of mastery playing this game." }
        ]
      },
      {
        id: "imi", title: "Part 3 of 5", scale: "true7",
        intro: "How true is each statement for you?",
        items: [
          { id: "imi_c1", text: "I think I am pretty good at this game." },
          { id: "imi_c2", text: "I think I did pretty well at this game, compared to other players." },
          { id: "imi_c3", text: "After playing this game for a while, I felt pretty competent." },
          { id: "imi_c4", text: "I am satisfied with my performance in this game." },
          { id: "imi_c5", text: "I was pretty skilled at this game." },
          { id: "imi_c6", text: "This was a game that I couldn't do very well.", reverse: true }
        ]
      },
      {
        id: "con", title: "Part 4 of 5", scale: "true7",
        intro: "How true is each statement for you?",
        items: [
          { id: "con1", text: "I felt my actions in the room caused what happened in the game." },
          { id: "con2", text: "The room and the game felt like one activity." },
          { id: "con3", text: "The game noticed what I did in the room." }
        ]
      },
      {
        id: "open", title: "Part 5 of 5",
        intro: "Two open questions. Write as much or as little as you like.",
        items: [
          { id: "open_finish", type: "text", text: "What did you notice when you finished a chore?", optional: true },
          { id: "open_keep", type: "text", text: "What would make you keep playing?", optional: true }
        ]
      }
    ]
  }
};

// Scale scores, as in A4 section 6 ("Score the questionnaires"): reverse PU (6 - x) and IMI (R) (8 - x),
// average per scale, skip missing items (a scale with more than one missing item stays empty).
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
