# 🍚 학교 급식 조회 웹 앱

NEIS Open API를 이용한 학교 급식 조회 웹 애플리케이션입니다.

## 📋 기능

- 17개 시도교육청 선택
- 학교명 검색 (실시간 검색)
- 조회 기준일 선택
- 주간 급식 정보 조회 (월~금)
- 반응형 디자인 (모바일 지원)

## 🛠️ 기술 스택

- **Frontend**: React 18 + Vite
- **API**: NEIS Open API
- **HTTP Client**: Axios
- **Styling**: CSS3

## 🚀 시작하기

### 필수 요구사항

- Node.js 14+ 및 npm/yarn

### 설치

```bash
# 프로젝트 디렉토리로 이동
cd neismeal

# 의존성 설치
npm install
```

### 개발 서버 실행

```bash
npm run dev
```

http://localhost:3000 에서 앱이 자동으로 열립니다.

### 프로덕션 빌드

```bash
npm run build
```

`dist` 폴더에 최적화된 빌드 파일이 생성됩니다.

## 📦 배포

### Netlify 배포

1. 프로젝트를 GitHub에 푸시합니다.
2. [Netlify](https://www.netlify.com/)에 로그인합니다.
3. "New site from Git" 클릭
4. GitHub 저장소 선택
5. 빌드 설정 (자동 감지됨):
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Deploy 버튼 클릭

## 🔍 API 명세

### 학교 검색 (schoolInfo)

```javascript
searchSchools(atptOfcdcScCode, schoolName)
// atptOfcdcScCode: 시도교육청 코드 (예: 'B10')
// schoolName: 학교명 (예: '오금중학교')
```

응답: `[{ code: string, name: string }, ...]`

### 주간 급식 조회 (mealServiceDietInfo)

```javascript
getWeeklyMealInfo(atptOfcdcScCode, sdSchulCode, dateStr)
// atptOfcdcScCode: 시도교육청 코드
// sdSchulCode: 학교 행정표준 코드
// dateStr: 기준일 (YYYYMMDD 형식)
```

응답: 급식 정보 배열

## 📊 검증 케이스

- ✅ 서울특별시교육청 코드: `B10`
- ✅ 오금중학교 행정표준코드: `7130197`
- ✅ 검색 결과에 올바른 학교 코드 포함 확인
- ✅ 주간 급식 조회 시 월~금 데이터 반환

## 🐛 트러블슈팅

### CORS 에러

NEIS API는 CORS를 지원합니다. 필요시 프록시 설정 확인

### 급식 정보 미조회

- 학교 선택 여부 확인
- 해당 날짜에 급식이 없는 경우 (휴일 등)
- API 응답 구조 확인: `[1].row`

## 📝 라이선스

MIT

## 🔗 참고

- [NEIS Open API 문서](https://open.neis.go.kr/portal/data/service/selectServicePage.do?page=1&rows=10&sortColumn=&sortDirection=&infId=OPEN17320190722180924242823&infSeq=1)
- [Vite 문서](https://vitejs.dev/)
- [React 문서](https://react.dev/)
