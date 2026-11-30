// express module 불러오기
const express = require('express');

// 라우터 생성
const router = express.Router();
// 라우팅 설정
// 글쓰기
router.route('/write')
.get((req,res)=>{
    res.render('write');
})
.post(async(req,res)=>{
    // post data 가져오기
    let {userid, title, content} = req.body;
    if( !userid || !title || !content ){
        return res.status(400).send('필수값이 입력되지 않았습니다.');
    }
    // mySQL 연결 모듈 불러오기
    let dbConnection = require('../db/dbConnect');
    try{
        let sql = `insert into board values (NULL, '${userid}', '${title}', '${content}', 0, now(), '')`;
        let [results] = await dbConnection.query(sql);
        console.log('글쓰기 성공: ', results);
        return res.render('write_res', {error: false});
    } catch(err){
        console.error('insert 쿼리 실행 중 오류 발생: ', err);
        return res.status(400).send('쿼리 실행 오류');
    }
});

// 리스트 페이지
router.route('/list{/*page}')  // 선택적 파라미터 page를 받도록 설정
.get(async(req,res)=>{
    let page = req.params.page || 0; // page가 없으면 기본값 0

    // mySQL 연결 모듈 불러오기
    let dbConnection = require('../db/dbConnect');
    // 전체 글 수 확인
    let totalCount = 0;
    let pageCount = 5; // 한 페이지에 보여줄 글 수
    let totalPage = 0; // 전체 페이지 수
    let offset = 0;

    try{
        let sql = `select count(*) as cnt from board`;
        let [results] = await dbConnection.query(sql);
        totalCount = results[0].cnt;
        totalPage = Math.ceil(totalCount / pageCount);
        if( page < 0 ) page = 0;
        if( page >= totalPage ) page = totalPage - 1;
        offset = page * pageCount;        
    }
    catch(err){
        console.error('전체 글 개수 조회 오류: ', err);
        return res.status(400).send('게시판 목록 조회 오류');
    }
    try{
        //let sql = `select idx, userid, title, DATE_FORMAT(reg_date, '%Y-%m-%d %H:%i:%s') as reg_date, hit from board order by idx desc limit ${offset}, ${pageCount}`;
        let sql = `select idx, userid, title, reg_date, hit from board order by idx desc limit ${offset}, ${pageCount}`;
        let [rows] = await dbConnection.query(sql);
        return res.render('list', { rows: rows, page: page, totalPage: totalPage});
    }
    catch(err){
        console.error(`${page} 페이지 글목록 조회 오류: `, err);
        return res.status(400).send('게시판 목록 조회 오류');
    }
});

module.exports = router;