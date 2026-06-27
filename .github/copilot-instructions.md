<!-- Copilot Instructions for NEIS Meal Search App -->

## 프로젝트 개요

React + Vite로 구축한 NEIS Open API 기반 학교 급식 조회 웹 애플리케이션

## 완료된 작업

- ✅ React + Vite 프로젝트 구조 생성
- ✅ 17개 시도교육청 데이터 정의
- ✅ NEIS API 호출 함수 구현 (searchSchools, getWeeklyMealInfo)
- ✅ React 메인 컴포넌트 작성
- ✅ 반응형 CSS 스타일 적용
- ✅ Netlify 배포 설정

## 주요 파일 구조

```
src/
  ├── api/
  │   └── neis.js           # NEIS API 호출 함수
  ├── constants/
  │   └── educationOffices.js # 17개 교육청 데이터
  ├── components/
  │   ├── MealSearchApp.jsx  # 메인 컴포넌트
  │   └── MealSearchApp.css  # 스타일
  ├── App.jsx
  ├── main.jsx
  └── index.css
netlify.toml                 # Netlify 배포 설정
vite.config.js              # Vite 설정
package.json                # 프로젝트 의존성
```

## 사용 기술

- React 18
- Vite
- Axios
- CSS3

## 다음 단계

1. 의존성 설치: `npm install`
2. 개발 서버 실행: `npm run dev`
3. API 검증: B10 + 오금중학교(7130197) 테스트
4. 프로덕션 빌드: `npm run build`
5. Netlify 배포
