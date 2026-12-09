/*
 * TOEFL ITP 形式のオリジナルリスニング問題データ
 *
 * すべて書き下ろしのオリジナルです（過去問の転載ではありません）。
 * 公式ガイドの分類に合わせて設問に type を付けています。
 *
 * 設問タイプ（苦手分析の軸）:
 *   gist        ... 主旨・話題
 *   detail      ... 詳細
 *   inference   ... 推測
 *   advice      ... 助言・提案
 *   prediction  ... 次の行動の予測
 *   vocabulary  ... 語彙・慣用表現の意味
 */

const TYPE_LABELS = {
  gist: "主旨 (Gist)",
  detail: "詳細 (Detail)",
  inference: "推測 (Inference)",
  advice: "助言・提案 (Advice/Suggestion)",
  prediction: "予測 (Prediction)",
  vocabulary: "語彙・慣用表現 (Vocabulary)",
};

const QUIZZES = [
  /* ---------------- PART A: Short Conversations ---------------- */
  {
    id: "a1",
    part: "A",
    title: "Returning a Library Book",
    level: "Beginner",
    speakers: ["Man", "Woman"],
    lines: [
      { speaker: "Man", text: "Excuse me, I'd like to return this book, but I think it's two days overdue." },
      { speaker: "Woman", text: "Let me check. Yes, it is, but don't worry — the first week is free of charge for students." },
    ],
    questions: [
      {
        prompt: "What does the woman mean?",
        choices: [
          "The man does not have to pay a late fee.",
          "The man returned the book on time.",
          "The library is closed this week.",
          "The man must renew the book.",
        ],
        answer: 0,
        type: "vocabulary",
        explanation:
          "“free of charge” は「無料で」という意味。女性は最初の1週間の延滞は無料だと伝えているので、男性は延滞料を払う必要がありません。",
      },
    ],
  },
  {
    id: "a2",
    part: "A",
    title: "A Full Class",
    level: "Intermediate",
    speakers: ["Woman", "Man"],
    lines: [
      { speaker: "Woman", text: "I really wanted to take Professor Lin's psychology seminar, but it's already full." },
      { speaker: "Man", text: "Why don't you ask her to put you on the waiting list? Someone usually drops in the first week." },
    ],
    questions: [
      {
        prompt: "What does the man suggest the woman do?",
        choices: [
          "Take a different seminar instead.",
          "Ask to be placed on the waiting list.",
          "Talk to Professor Lin after the semester.",
          "Drop the course she is in now.",
        ],
        answer: 1,
        type: "advice",
        explanation:
          "“Why don't you ...?” は提案の表現。男性はウェイティングリストに載せてもらうよう提案しています。",
      },
    ],
  },
  {
    id: "a3",
    part: "A",
    title: "Lab Report Deadline",
    level: "Intermediate",
    speakers: ["Man", "Woman"],
    lines: [
      { speaker: "Man", text: "Did you finish the chemistry lab report? It's due tomorrow morning." },
      { speaker: "Woman", text: "Tomorrow? I thought we had until Friday! I've barely started the analysis section." },
    ],
    questions: [
      {
        prompt: "What can be inferred about the woman?",
        choices: [
          "She has already submitted the report.",
          "She misunderstood the deadline.",
          "She is not taking the chemistry class.",
          "She finished the analysis section early.",
        ],
        answer: 1,
        type: "inference",
        explanation:
          "女性は締め切りが金曜だと思っていたと言っているので、期限を勘違いしていたと推測できます。明示はされていないため推測問題です。",
      },
    ],
  },

  /* ---------------- PART B: Longer Conversation ---------------- */
  {
    id: "b1",
    part: "B",
    title: "Choosing a Research Topic",
    level: "Intermediate",
    speakers: ["Student", "Professor"],
    lines: [
      { speaker: "Student", text: "Professor Carter, do you have a minute? I'm having trouble choosing a topic for my history term paper." },
      { speaker: "Professor", text: "Of course. What periods or themes have interested you most this semester?" },
      { speaker: "Student", text: "I really enjoyed the unit on nineteenth-century transportation — especially how the railroads changed small towns." },
      { speaker: "Professor", text: "That's a rich topic. But it could be quite broad. You might focus on one region or even a single town and trace how the railroad affected its economy." },
      { speaker: "Student", text: "That makes sense. Where would you recommend I start looking for sources?" },
      { speaker: "Professor", text: "Begin with the library's digital archive of local newspapers. Then come to my office hours on Thursday and we'll review your outline together." },
    ],
    questions: [
      {
        prompt: "What are the speakers mainly discussing?",
        choices: [
          "A field trip to a railroad museum.",
          "How to narrow down a paper topic.",
          "A change to the course schedule.",
          "The student's grade on a previous paper.",
        ],
        answer: 1,
        type: "gist",
        explanation:
          "会話全体は、学生がレポートの題材を決め、範囲を絞り込むための相談です。これが主旨になります。",
      },
      {
        prompt: "What does the professor recommend the student do first to find sources?",
        choices: [
          "Interview residents of a small town.",
          "Read nineteenth-century novels.",
          "Use the library's digital newspaper archive.",
          "Visit several regional railroads.",
        ],
        answer: 2,
        type: "detail",
        explanation:
          "教授は「まず図書館のデジタル新聞アーカイブから始めなさい」と具体的に述べています。詳細を問う問題です。",
      },
      {
        prompt: "What will the student probably do on Thursday?",
        choices: [
          "Submit the final paper.",
          "Meet the professor to review an outline.",
          "Give a presentation to the class.",
          "Choose a completely new topic.",
        ],
        answer: 1,
        type: "prediction",
        explanation:
          "教授は木曜のオフィスアワーでアウトラインを一緒に見ようと言っているので、学生は木曜に教授と会うと予測できます。",
      },
    ],
  },

  /* ---------------- PART C: Talk / Lecture ---------------- */
  {
    id: "c1",
    part: "C",
    title: "Orientation: The Writing Center",
    level: "Intermediate",
    speakers: ["Speaker"],
    lines: [
      { speaker: "Speaker", text: "Good morning, everyone, and welcome to your first-year orientation. I'd like to tell you about one of the most useful resources on campus: the Writing Center." },
      { speaker: "Speaker", text: "The Writing Center is located on the second floor of the main library. It's staffed by trained graduate students who can help you at any stage of a writing assignment — from brainstorming ideas to polishing a final draft." },
      { speaker: "Speaker", text: "A common misunderstanding is that the Center is only for students who are struggling. In fact, strong writers use it too, because a second reader always helps you see your work more clearly." },
      { speaker: "Speaker", text: "One important point: appointments fill up quickly near exam periods, so I strongly recommend booking at least a week in advance. You can reserve a slot through the student portal." },
    ],
    questions: [
      {
        prompt: "What is the main purpose of the talk?",
        choices: [
          "To explain how to apply for graduate school.",
          "To introduce a campus writing resource.",
          "To describe the library's new building.",
          "To announce a change in exam dates.",
        ],
        answer: 1,
        type: "gist",
        explanation:
          "話全体はライティングセンターという学内リソースの紹介です。これが主旨・目的になります。",
      },
      {
        prompt: "According to the speaker, who staffs the Writing Center?",
        choices: [
          "Visiting professors.",
          "First-year students.",
          "Trained graduate students.",
          "Library administrators.",
        ],
        answer: 2,
        type: "detail",
        explanation:
          "話し手は「訓練を受けた大学院生が常駐している」と明確に述べています。詳細問題です。",
      },
      {
        prompt: "What does the speaker imply about strong writers?",
        choices: [
          "They rarely need to revise their work.",
          "They can also benefit from the Writing Center.",
          "They should become tutors themselves.",
          "They do not need to make appointments.",
        ],
        answer: 1,
        type: "inference",
        explanation:
          "「優れた書き手も利用する。第二の読み手がいると自分の文章がよく見えるから」という発言から、優れた書き手にも有益だと示唆されています。",
      },
      {
        prompt: "What does the speaker advise students to do?",
        choices: [
          "Book an appointment well in advance.",
          "Avoid the Center during the first year.",
          "Bring a printed copy of every draft.",
          "Visit only after final exams.",
        ],
        answer: 0,
        type: "advice",
        explanation:
          "話し手は「少なくとも1週間前に予約することを強く勧める」と助言しています。",
      },
    ],
  },
];
