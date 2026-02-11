const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const port = 3000;

app.use(cors());

// SQLite 데이터베이스 연결
// Vercel 등 서버리스 환경에서는 파일 시스템 경로가 다를 수 있으므로 process.cwd() 사용 권장
const dbPath = path.join(process.cwd(), 'test.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('SQLite 연결 실패:', err.message);
  } else {
    console.log('SQLite 데이터베이스에 연결되었습니다.');
  }
});

// Promise wrapper for db.all to use async/await
function query(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

// 특정 시설물 정보를 가져오는 API 엔드포인트 (fclts_objc_id 사용)
app.get('/api/facility/:fclts_objc_id', async (req, res) => {
  const { fclts_objc_id } = req.params;
  if (!fclts_objc_id) {
    return res.status(400).json({ error: 'fclts_objc_id가 필요합니다.' });
  }

  try {
    // 1. fclts_objc_id -> fclts_objc_type_id 조회 (from cusl_bim_objt_id)
    const objtTypeIdRows = await query('SELECT fclts_objc_type_id FROM cusl_bim_objt_id WHERE fclts_objc_id = ?', [fclts_objc_id]);

    if (objtTypeIdRows.length === 0) {
      return res.status(404).json({ error: '해당 fclts_objc_id에 대한 객체 타입을 찾을 수 없습니다.' });
    }
    const fclts_objc_type_id = objtTypeIdRows[0].fclts_objc_type_id;

    // 2. fclts_objc_type_id로 관련된 모든 fclts_objc_id 목록과 fclts_intg_id 조회
    const [relatedIdsRows, objtTypeRows] = await Promise.all([
        query('SELECT fclts_objc_id FROM cusl_bim_objt_id WHERE fclts_objc_type_id = ?', [fclts_objc_type_id]),
        query('SELECT fclts_intg_id, bim_objt_type FROM cusl_bim_objt_type WHERE fclts_objc_type_id = ?', [fclts_objc_type_id])
    ]);

    if (objtTypeRows.length === 0) {
      return res.status(404).json({ error: '해당 fclts_objc_type_id에 대한 객체 타입 정보를 찾을 수 없습니다.' });
    }
    const { fclts_intg_id, bim_objt_type } = objtTypeRows[0];
    const relatedObjectIds = relatedIdsRows.map(row => row.fclts_objc_id);

    // 3. fclts_intg_id를 사용하여 기본 정보, 일상점검, 정기점검 이력 조회
    const [basicInfoRows, dailyInspectionsRows, regularInspectionsRows] = await Promise.all([
      query('SELECT * FROM cusl_bast_main_slin WHERE fclts_intg_id = ?', [fclts_intg_id]),
      query('SELECT * FROM cusl_main_dain WHERE fclts_intg_id = ? ORDER BY ispc_dates DESC', [fclts_intg_id]),
      query('SELECT * FROM cusl_main_rein WHERE fclts_intg_id = ? ORDER BY ispc_strt_dates DESC', [fclts_intg_id]),
    ]);

    // 4. fclts_objc_type_id를 사용하여 모든 연관된 cusl_faci_* 테이블 조회
    const faciPromises = [
        query('SELECT * FROM cusl_faci_drfa WHERE fclts_df = ?', [fclts_objc_type_id]),
        query('SELECT * FROM cusl_faci_fapr WHERE fclts_fp = ?', [fclts_objc_type_id]),
        query('SELECT * FROM cusl_faci_grac WHERE fclts_ga = ?', [fclts_objc_type_id]),
        query('SELECT * FROM cusl_faci_infa WHERE fclts_if = ?', [fclts_objc_type_id]),
        query('SELECT * FROM cusl_faci_nail WHERE fclts_na = ?', [fclts_objc_type_id]),
        query('SELECT * FROM cusl_faci_reme WHERE fclts_rf = ?', [fclts_objc_type_id]),
        query('SELECT * FROM cusl_faci_robo WHERE fclts_rb = ?', [fclts_objc_type_id]),
    ];
    const faciResults = await Promise.all(faciPromises);

    const facilityDetails = {
        drfa: faciResults[0][0] || null,
        fapr: faciResults[1][0] || null,
        grac: faciResults[2][0] || null,
        infa: faciResults[3][0] || null,
        nail: faciResults[4][0] || null,
        reme: faciResults[5][0] || null,
        robo: faciResults[6][0] || null,
    };

    if (basicInfoRows.length === 0) {
      return res.status(404).json({ error: '해당 ID의 기본 시설물 정보를 찾을 수 없습니다.' });
    }

    // 5. 결과를 하나의 객체로 조합하여 반환
    const responseData = {
      basicInfo: basicInfoRows[0],
      dailyInspections: dailyInspectionsRows,
      regularInspections: regularInspectionsRows,
      facilityDetails: facilityDetails,
      objectTypeInfo: { fclts_intg_id, bim_objt_type, fclts_objc_type_id },
      relatedObjectIds: relatedObjectIds // 관련된 모든 객체 ID 목록 추가
    };

    res.json(responseData);

  } catch (err) {
    console.error('데이터베이스 조회 오류:', err);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

// 로컬 실행 시에만 listen
if (require.main === module) {
  app.listen(port, () => {
    console.log(`서버가 http://localhost:${port} 에서 실행 중입니다.`);
  });
}

module.exports = app;
