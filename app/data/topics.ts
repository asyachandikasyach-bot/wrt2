import type { TopicCategory } from "./essay-types";

export interface Topic {
  id: string;
  question: string;
  category: TopicCategory;
  questionType: string;
  keywords: string[];
  isCustom: boolean;
}

export const PRESET_TOPICS: Topic[] = [
  // Education
  {
    id: "edu-1",
    question:
      "Some people believe that university students should study whatever they like. Others think they should only study subjects that will be useful in the future, such as science and technology. Discuss both views and give your opinion.",
    category: "Education",
    questionType: "Discussion",
    keywords: ["university", "curriculum", "practical skills", "academic freedom"],
    isCustom: false,
  },
  {
    id: "edu-2",
    question:
      "Online learning is becoming increasingly popular. Do the advantages of online education outweigh the disadvantages?",
    category: "Education",
    questionType: "Advantages/Disadvantages",
    keywords: ["online learning", "distance education", "technology", "accessibility"],
    isCustom: false,
  },
  {
    id: "edu-3",
    question:
      "Some people think that exams are a good way to assess students' abilities. Others believe continuous assessment is better. Discuss both views and give your opinion.",
    category: "Education",
    questionType: "Discussion",
    keywords: ["assessment", "exams", "continuous evaluation", "student performance"],
    isCustom: false,
  },
  {
    id: "edu-4",
    question:
      "To what extent do you agree that practical skills should be taught in schools alongside academic subjects?",
    category: "Education",
    questionType: "Opinion",
    keywords: ["practical skills", "vocational training", "curriculum", "life skills"],
    isCustom: false,
  },
  {
    id: "edu-5",
    question:
      "Many students choose to study abroad. What are the main benefits and drawbacks of studying in a foreign country?",
    category: "Education",
    questionType: "Advantages/Disadvantages",
    keywords: ["study abroad", "international education", "cultural exchange"],
    isCustom: false,
  },

  // Work & Employment
  {
    id: "work-1",
    question:
      "Some people believe that work-life balance is more important than career success. To what extent do you agree or disagree?",
    category: "Work & Employment",
    questionType: "Opinion",
    keywords: ["work-life balance", "career", "quality of life", "success"],
    isCustom: false,
  },
  {
    id: "work-2",
    question:
      "Remote working is becoming more common. Do the advantages of working from home outweigh the disadvantages?",
    category: "Work & Employment",
    questionType: "Advantages/Disadvantages",
    keywords: ["remote work", "telecommuting", "flexibility", "productivity"],
    isCustom: false,
  },
  {
    id: "work-3",
    question:
      "Some people think job satisfaction is more important than job security. Others disagree. Discuss both views and give your opinion.",
    category: "Work & Employment",
    questionType: "Discussion",
    keywords: ["job satisfaction", "job security", "career fulfillment"],
    isCustom: false,
  },
  {
    id: "work-4",
    question: "Competition in the workplace can be beneficial. To what extent do you agree or disagree?",
    category: "Work & Employment",
    questionType: "Opinion",
    keywords: ["workplace competition", "productivity", "collaboration"],
    isCustom: false,
  },
  {
    id: "work-5",
    question: "Many companies now offer flexible working hours. Is this a positive or negative development?",
    category: "Work & Employment",
    questionType: "Positive/Negative",
    keywords: ["flexible hours", "work schedule", "employee wellbeing"],
    isCustom: false,
  },

  // Technology
  {
    id: "tech-1",
    question:
      "Social media has both positive and negative effects on society. Discuss both views and give your opinion.",
    category: "Technology",
    questionType: "Discussion",
    keywords: ["social media", "communication", "privacy", "connection"],
    isCustom: false,
  },
  {
    id: "tech-2",
    question:
      "Artificial intelligence is replacing human workers in many industries. Do the benefits outweigh the drawbacks?",
    category: "Technology",
    questionType: "Advantages/Disadvantages",
    keywords: ["AI", "automation", "employment", "efficiency"],
    isCustom: false,
  },
  {
    id: "tech-3",
    question: "To what extent do you agree that technology has made people less creative?",
    category: "Technology",
    questionType: "Opinion",
    keywords: ["technology", "creativity", "innovation", "dependence"],
    isCustom: false,
  },
  {
    id: "tech-4",
    question: "Online communication is replacing face-to-face interaction. Is this a positive or negative development?",
    category: "Technology",
    questionType: "Positive/Negative",
    keywords: ["online communication", "face-to-face", "social skills"],
    isCustom: false,
  },
  {
    id: "tech-5",
    question: "Why do people spend so much time on their smartphones? What are the effects of this trend?",
    category: "Technology",
    questionType: "Two-Part",
    keywords: ["smartphones", "screen time", "addiction", "social impact"],
    isCustom: false,
  },

  // Environment
  {
    id: "env-1",
    question:
      "Climate change is one of the biggest threats facing the world today. What are the causes and what measures can be taken?",
    category: "Environment",
    questionType: "Problem-Solution",
    keywords: ["climate change", "global warming", "sustainability"],
    isCustom: false,
  },
  {
    id: "env-2",
    question:
      "Some people think individuals should take responsibility for protecting the environment. Others believe governments should be responsible. Discuss both views.",
    category: "Environment",
    questionType: "Discussion",
    keywords: ["environmental responsibility", "individual action", "government policy"],
    isCustom: false,
  },
  {
    id: "env-3",
    question: "To what extent do you agree that recycling should be mandatory for all households?",
    category: "Environment",
    questionType: "Opinion",
    keywords: ["recycling", "waste management", "sustainability"],
    isCustom: false,
  },
  {
    id: "env-4",
    question: "Pollution in cities is increasing. What are the main causes and what solutions can you suggest?",
    category: "Environment",
    questionType: "Problem-Solution",
    keywords: ["pollution", "urban environment", "air quality"],
    isCustom: false,
  },
  {
    id: "env-5",
    question: "Many species are becoming extinct. Why is this happening and what can be done to prevent it?",
    category: "Environment",
    questionType: "Two-Part",
    keywords: ["extinction", "biodiversity", "conservation"],
    isCustom: false,
  },

  // Health
  {
    id: "health-1",
    question:
      "Some people believe governments should promote healthy lifestyles. Others think it is individuals' responsibility. Discuss both views.",
    category: "Health",
    questionType: "Discussion",
    keywords: ["public health", "lifestyle", "government intervention"],
    isCustom: false,
  },
  {
    id: "health-2",
    question:
      "Regular exercise is important for health. To what extent do you agree that schools should require daily physical education?",
    category: "Health",
    questionType: "Opinion",
    keywords: ["exercise", "physical education", "student health"],
    isCustom: false,
  },
  {
    id: "health-3",
    question: "Fast food consumption is increasing globally. What are the effects and what can be done?",
    category: "Health",
    questionType: "Problem-Solution",
    keywords: ["fast food", "obesity", "nutrition", "public health"],
    isCustom: false,
  },
  {
    id: "health-4",
    question: "Mental health awareness is growing. Is this a positive or negative development?",
    category: "Health",
    questionType: "Positive/Negative",
    keywords: ["mental health", "awareness", "wellbeing"],
    isCustom: false,
  },
  {
    id: "health-5",
    question: "Why are people living longer than before? What are the implications of an ageing population?",
    category: "Health",
    questionType: "Two-Part",
    keywords: ["life expectancy", "ageing population", "healthcare"],
    isCustom: false,
  },

  // Society
  {
    id: "soc-1",
    question: "Crime rates are increasing in many cities. What are the causes and what solutions can you propose?",
    category: "Society",
    questionType: "Problem-Solution",
    keywords: ["crime", "urban safety", "law enforcement"],
    isCustom: false,
  },
  {
    id: "soc-2",
    question:
      "Gender equality in the workplace has improved. To what extent do you agree that more progress is still needed?",
    category: "Society",
    questionType: "Opinion",
    keywords: ["gender equality", "workplace", "discrimination"],
    isCustom: false,
  },
  {
    id: "soc-3",
    question:
      "Some people think the traditional family structure is changing. Is this a positive or negative development?",
    category: "Society",
    questionType: "Positive/Negative",
    keywords: ["family structure", "social change", "tradition"],
    isCustom: false,
  },
  {
    id: "soc-4",
    question: "The gap between rich and poor is widening. What problems does this cause and what can be done?",
    category: "Society",
    questionType: "Problem-Solution",
    keywords: ["inequality", "wealth gap", "social justice"],
    isCustom: false,
  },
  {
    id: "soc-5",
    question: "Why is the birth rate declining in many developed countries? What are the effects?",
    category: "Society",
    questionType: "Two-Part",
    keywords: ["birth rate", "demographics", "population decline"],
    isCustom: false,
  },

  // Media
  {
    id: "media-1",
    question: "The media has significant influence on public opinion. To what extent do you agree this is a problem?",
    category: "Media",
    questionType: "Opinion",
    keywords: ["media influence", "public opinion", "journalism"],
    isCustom: false,
  },
  {
    id: "media-2",
    question: "Traditional newspapers are being replaced by online news. Do the advantages outweigh the disadvantages?",
    category: "Media",
    questionType: "Advantages/Disadvantages",
    keywords: ["digital news", "newspapers", "journalism"],
    isCustom: false,
  },
  {
    id: "media-3",
    question: "Advertising influences consumer behavior. Some think it should be regulated. Discuss both views.",
    category: "Media",
    questionType: "Discussion",
    keywords: ["advertising", "consumer behavior", "regulation"],
    isCustom: false,
  },
  {
    id: "media-4",
    question: "Censorship of media content is necessary. To what extent do you agree or disagree?",
    category: "Media",
    questionType: "Opinion",
    keywords: ["censorship", "freedom of speech", "media regulation"],
    isCustom: false,
  },
  {
    id: "media-5",
    question: "Why do celebrities have such influence on young people? What are the effects of this?",
    category: "Media",
    questionType: "Two-Part",
    keywords: ["celebrity culture", "influence", "youth"],
    isCustom: false,
  },

  // Globalisation
  {
    id: "glob-1",
    question: "Globalisation has made the world more connected. Do the benefits outweigh the drawbacks?",
    category: "Globalisation",
    questionType: "Advantages/Disadvantages",
    keywords: ["globalisation", "connectivity", "cultural exchange"],
    isCustom: false,
  },
  {
    id: "glob-2",
    question: "International trade benefits all countries. To what extent do you agree or disagree?",
    category: "Globalisation",
    questionType: "Opinion",
    keywords: ["international trade", "economy", "global market"],
    isCustom: false,
  },
  {
    id: "glob-3",
    question: "Local cultures are disappearing due to globalisation. Is this a positive or negative development?",
    category: "Globalisation",
    questionType: "Positive/Negative",
    keywords: ["cultural identity", "globalisation", "tradition"],
    isCustom: false,
  },
  {
    id: "glob-4",
    question: "Why are people migrating to other countries more than before? What are the effects?",
    category: "Globalisation",
    questionType: "Two-Part",
    keywords: ["migration", "immigration", "cultural diversity"],
    isCustom: false,
  },
  {
    id: "glob-5",
    question: "English is becoming a global language. Some see this as positive, others negative. Discuss both views.",
    category: "Globalisation",
    questionType: "Discussion",
    keywords: ["English language", "global communication", "linguistic diversity"],
    isCustom: false,
  },

  // Government
  {
    id: "gov-1",
    question: "Governments should spend more on education than on defense. To what extent do you agree?",
    category: "Government",
    questionType: "Opinion",
    keywords: ["public spending", "education", "defense", "priorities"],
    isCustom: false,
  },
  {
    id: "gov-2",
    question: "Healthcare should be free for all citizens. Discuss the advantages and disadvantages.",
    category: "Government",
    questionType: "Advantages/Disadvantages",
    keywords: ["healthcare", "public services", "universal healthcare"],
    isCustom: false,
  },
  {
    id: "gov-3",
    question: "Some think governments should control the internet. Others disagree. Discuss both views.",
    category: "Government",
    questionType: "Discussion",
    keywords: ["internet regulation", "freedom", "government control"],
    isCustom: false,
  },
  {
    id: "gov-4",
    question: "Public transportation should be free in cities. To what extent do you agree?",
    category: "Government",
    questionType: "Opinion",
    keywords: ["public transport", "urban planning", "accessibility"],
    isCustom: false,
  },
  {
    id: "gov-5",
    question: "Why do some countries have higher taxes than others? What are the effects?",
    category: "Government",
    questionType: "Two-Part",
    keywords: ["taxation", "public services", "economy"],
    isCustom: false,
  },

  // Culture
  {
    id: "cult-1",
    question: "Traditional culture is being lost in modern society. What are the causes and solutions?",
    category: "Culture",
    questionType: "Problem-Solution",
    keywords: ["traditional culture", "modernisation", "cultural preservation"],
    isCustom: false,
  },
  {
    id: "cult-2",
    question: "Fashion trends change rapidly. Is this a positive or negative development?",
    category: "Culture",
    questionType: "Positive/Negative",
    keywords: ["fashion", "consumerism", "cultural trends"],
    isCustom: false,
  },
  {
    id: "cult-3",
    question: "To what extent do you agree that traditional festivals should be preserved?",
    category: "Culture",
    questionType: "Opinion",
    keywords: ["festivals", "tradition", "cultural heritage"],
    isCustom: false,
  },
  {
    id: "cult-4",
    question: "International cuisine is becoming popular everywhere. Do the advantages outweigh the disadvantages?",
    category: "Culture",
    questionType: "Advantages/Disadvantages",
    keywords: ["food culture", "culinary diversity", "globalisation"],
    isCustom: false,
  },
  {
    id: "cult-5",
    question: "Why is consumerism increasing globally? What are the effects on society?",
    category: "Culture",
    questionType: "Two-Part",
    keywords: ["consumerism", "materialism", "society"],
    isCustom: false,
  },
];


