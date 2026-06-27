// API 검증 테스트 스크립트
import axios from 'axios';

const API_KEY = '3aeace82f952472ab2151a44cf0e736b';
const BASE_URL = 'https://open.neis.go.kr/hub';

async function testSchoolSearch() {
  console.log('=== 테스트 1: 학교 검색 ===');
  try {
    const response = await axios.get(`${BASE_URL}/schoolInfo`, {
      params: {
        ATPT_OFCDC_SC_CODE: 'B10',
        SCHUL_NM: '오금중학교',
        TYPE: 'json',
        KEY: API_KEY,
      },
    });

    console.log('응답 구조:', Object.keys(response.data));
    
    if (response.data.schoolInfo) {
      console.log('schoolInfo 길이:', response.data.schoolInfo.length);
      if (response.data.schoolInfo.length > 1) {
        console.log('schoolInfo[0] (헤더):', response.data.schoolInfo[0]);
        console.log('schoolInfo[1]의 row 존재:', !!response.data.schoolInfo[1].row);
        
        if (response.data.schoolInfo[1].row) {
          const schools = Array.isArray(response.data.schoolInfo[1].row) 
            ? response.data.schoolInfo[1].row 
            : [response.data.schoolInfo[1].row];
          
          console.log('검색된 학교 수:', schools.length);
          schools.forEach((school, idx) => {
            console.log(`  [${idx}] ${school.SCHUL_NM} (코드: ${school.SD_SCHUL_CODE})`);
          });

          // 검증: 오금중학교 7130197 확인
          const found = schools.find(s => s.SD_SCHUL_CODE === '7130197' && s.SCHUL_NM === '오금중학교');
          if (found) {
            console.log('✅ 검증 성공: 오금중학교(7130197) 찾음');
          } else {
            console.log('❌ 검증 실패: 오금중학교(7130197)를 찾을 수 없음');
          }
        }
      }
    }
  } catch (error) {
    console.error('❌ 에러:', error.response?.status, error.message);
  }
}

async function testMealSearch() {
  console.log('\n=== 테스트 2: 급식 조회 (오늘) ===');
  try {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const todayStr = `${year}${month}${day}`;

    console.log(`조회 날짜: ${todayStr}`);

    const response = await axios.get(`${BASE_URL}/mealServiceDietInfo`, {
      params: {
        ATPT_OFCDC_SC_CODE: 'B10',
        SD_SCHUL_CODE: '7130197',
        MLSV_YMD: todayStr,
        MMEAL_SC_CODE: 2,
        TYPE: 'json',
        KEY: API_KEY,
      },
    });

    console.log('응답 구조:', Object.keys(response.data));
    
    if (response.data.mealServiceDietInfo) {
      console.log('mealServiceDietInfo 길이:', response.data.mealServiceDietInfo.length);
      if (response.data.mealServiceDietInfo.length > 1) {
        console.log('mealServiceDietInfo[1]의 row 존재:', !!response.data.mealServiceDietInfo[1].row);
        
        if (response.data.mealServiceDietInfo[1].row) {
          const meals = Array.isArray(response.data.mealServiceDietInfo[1].row)
            ? response.data.mealServiceDietInfo[1].row
            : [response.data.mealServiceDietInfo[1].row];
          
          console.log('급식 정보 수:', meals.length);
          meals.forEach((meal, idx) => {
            console.log(`  [${idx}] ${meal.MLSV_YMD} - 메뉴:`);
            console.log(`       ${meal.DDISH_NM?.substring(0, 100)}...`);
          });
          
          console.log('✅ 급식 조회 성공');
        } else {
          console.log('⚠️ 해당 날짜에 급식 정보 없음');
        }
      }
    }
  } catch (error) {
    console.error('❌ 에러:', error.response?.status, error.message);
  }
}

async function runTests() {
  await testSchoolSearch();
  await testMealSearch();
}

runTests().catch(console.error);
