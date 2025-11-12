# 필라넷 AI 챗봇

필라넷의 AI 챗봇 웹 애플리케이션입니다.

## 기능

- **사업문의**: 다양한 사업 영역별 문의 처리
- **인재채용**: 채용 정보 제공 및 채용 공고 바로가기
- **뉴스레터 구독**: 이메일 구독 신청 및 개인정보 동의 처리

## 기술 스택

- **Frontend**: HTML5, CSS3, JavaScript ES6
- **Database**: Firebase Firestore v10.7.1
- **Design**: Figma 기반 UI/UX 디자인 시스템
- **Font**: Pretendard Variable

## 파일 구조

```
chat-2/
├── index.html          # 메인 HTML 파일
├── styles.css          # 스타일시트
├── script.js           # JavaScript 로직
└── README.md          # 프로젝트 문서
```

## 주요 컴포넌트

### 1. 사업문의
- Firebase 서브컬렉션 기반 동적 메뉴
- 사용자 정보 입력 폼 (이름, 회사명, 부서명, 직책, 이메일)
- 개인정보 수집 동의

### 2. 인재채용
- 채용공고 바로가기 버튼 (Figma 디자인 적용)
- 외부 링크 연결

### 3. 뉴스레터 구독
- 이메일 입력 및 동의 처리
- 개인정보 수집 동의 및 마케팅 활용 동의 (선택)

## 디자인 시스템

### 색상 팔레트
- **Primary**: #C01054 (CI Point)
- **Secondary**: #002967 (CI Navy)
- **Gray Scale**: #333333, #6B6B6B, #898989, #CCCCCC, #E7E7E7, #F7F7F7
- **Background**: #F8FAFC

### 인터랙션
- 버튼 호버 효과
- 폼 입력 포커스 상태
- 애니메이션 효과 (slideInUp, slideInRight)

## 개발 히스토리

- 초기 개발: 기본 챗봇 구조 및 Firebase 연동
- Figma 디자인 적용: 모든 UI 컴포넌트 Figma 디자인 시스템에 맞춰 구현
- 반응형 디자인 적용: 다양한 화면 크기 지원

## 라이센스

© 2025 Phylanet. All rights reserved.
