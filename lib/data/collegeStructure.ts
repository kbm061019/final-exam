export interface Department {
  id: string;
  name: string;
}

export interface College {
  id: string;
  name: string;
  departments: Department[];
}

export const collegeStructure: College[] = [
  {
    id: "college-basic",
    name: "기초교육원",
    departments: [
      { id: "dept-basic-0", name: "교양" }
    ]
  },
  {
    id: "college-humanities",
    name: "인문대학",
    departments: [
      { id: "dept-0-0", name: "국어국문학과" },
      { id: "dept-0-1", name: "영어영문학과" },
      { id: "dept-0-2", name: "독어독문학과" },
      { id: "dept-0-3", name: "불어불문학과" },
      { id: "dept-0-4", name: "일본지역문화학과" },
      { id: "dept-0-5", name: "중어중국학과" }
    ]
  },
  {
    id: "college-natural",
    name: "자연과학대학",
    departments: [
      { id: "dept-2-0", name: "수학과" },
      { id: "dept-2-1", name: "물리학과" },
      { id: "dept-2-2", name: "화학과" },
      { id: "dept-2-3", name: "패션산업학과" },
      { id: "dept-2-4", name: "해양학과" }
    ]
  },
  {
    id: "college-social",
    name: "사회과학대학",
    departments: [
      { id: "dept-1-0", name: "문헌정보학과" },
      { id: "dept-1-1", name: "사회복지학과" },
      { id: "dept-1-2", name: "미디어커뮤니케이션학과" },
      { id: "dept-1-3", name: "창의인재개발학과" }
    ]
  },
  {
    id: "college-global-politics",
    name: "글로벌정경대학",
    departments: [
      { id: "dept-3-0", name: "행정학과" },
      { id: "dept-3-1", name: "정치외교학과" },
      { id: "dept-3-2", name: "경제학과" },
      { id: "dept-3-3", name: "경제학과(야)" },
      { id: "dept-3-4", name: "Global Trade & Service학부" },
      { id: "dept-3-5", name: "무역학부(야)" },
      { id: "dept-3-6", name: "소비자학과" }
    ]
  },
  {
    id: "college-engineering",
    name: "공과대학",
    departments: [
      { id: "dept-5-0", name: "기계공학과" },
      { id: "dept-5-1", name: "전기공학과" },
      { id: "dept-5-2", name: "전자공학과" },
      { id: "dept-5-3", name: "전자공학부" },
      { id: "dept-5-4", name: "전자공학전공" },
      { id: "dept-5-5", name: "안전공학과" },
      { id: "dept-5-6", name: "반도체융합전공" },
      { id: "dept-5-7", name: "산업경영공학과" },
      { id: "dept-5-8", name: "신소재공학과" },
      { id: "dept-5-9", name: "바이오-로봇시스템공학과" },
      { id: "dept-5-10", name: "에너지화학공학과" }
    ]
  },
  {
    id: "college-it",
    name: "정보기술대학",
    departments: [
      { id: "dept-7-0", name: "컴퓨터공학부" },
      { id: "dept-7-1", name: "정보통신공학과" },
      { id: "dept-7-2", name: "임베디드시스템공학과" }
    ]
  },
  {
    id: "college-business",
    name: "경영대학",
    departments: [
      { id: "dept-4-0", name: "경영학부" },
      { id: "dept-4-1", name: "데이터과학과" },
      { id: "dept-4-2", name: "세무회계학과" }
    ]
  },
  {
    id: "college-arts-sports",
    name: "예술체육대학",
    departments: [
      { id: "dept-arts-0", name: "조형예술학부" },
      { id: "dept-arts-1", name: "한국화전공" },
      { id: "dept-arts-2", name: "서양화전공" },
      { id: "dept-arts-3", name: "디자인학부" },
      { id: "dept-arts-4", name: "스포츠과학부" },
      { id: "dept-arts-5", name: "공연예술학과" },
      { id: "dept-arts-6", name: "운동건강학부" }
    ]
  },
  {
    id: "college-education",
    name: "사범대학",
    departments: [
      { id: "dept-edu-0", name: "국어교육과" },
      { id: "dept-edu-3", name: "영어교육과" },
      { id: "dept-edu-6", name: "일어교육과" },
      { id: "dept-edu-1", name: "수학교육과" },
      { id: "dept-edu-7", name: "체육교육과" },
      { id: "dept-edu-4", name: "유아교육과" },
      { id: "dept-edu-2", name: "역사교육과" },
      { id: "dept-edu-5", name: "윤리교육과" }
    ]
  },
  {
    id: "college-urban",
    name: "도시과학대학",
    departments: [
      { id: "dept-urban-0", name: "도시행정학과" },
      { id: "dept-urban-1", name: "도시환경공학부" },
      { id: "dept-urban-2", name: "건설환경공학전공" },
      { id: "dept-urban-3", name: "환경공학전공" },
      { id: "dept-urban-4", name: "도시공학과" },
      { id: "dept-urban-5", name: "도시건축학부" },
      { id: "dept-urban-6", name: "건축공학전공" },
      { id: "dept-urban-7", name: "도시건축학전공" }
    ]
  },
  {
    id: "college-bio",
    name: "생명과학기술대학",
    departments: [
      { id: "dept-bio-0", name: "생명과학부" },
      { id: "dept-bio-1", name: "생명과학전공" },
      { id: "dept-bio-2", name: "분자의생명전공" },
      { id: "dept-bio-3", name: "생명공학부" },
      { id: "dept-bio-4", name: "생명공학전공" },
      { id: "dept-bio-5", name: "나노바이오공학전공" }
    ]
  },
  {
    id: "college-convergence",
    name: "융합자유전공대학",
    departments: [
      { id: "dept-conv-0", name: "자유전공학부" }
    ]
  },
  {
    id: "college-northeast-asia",
    name: "동북아국제통상물류학부",
    departments: [
      { id: "dept-ne-0", name: "동북아국제통상전공" },
      { id: "dept-ne-1", name: "IBE전공" },
      { id: "dept-ne-2", name: "스마트물류공학전공" }
    ]
  },
  {
    id: "college-law",
    name: "법학부",
    departments: [
      { id: "dept-law-0", name: "법학부" }
    ]
  }
];
