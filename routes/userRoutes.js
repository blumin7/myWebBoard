// express module 불러오기
const express = require('express');
// 라우터 생성
const router = express.Router();
// 라우팅 설정

// 회원가입 페이지
router.route('/reg')
.get((req,res)=>{
    res.render('register');
})
.post(async(req,res)=>{
    // post data 가져오기
    const {userid, passwd, name, email } = req.body;
    if( !userid || !passwd || !name || !email ){
        return res.status(400).send('필수값이 입력되지 않았습니다.');
    }
    // mySQL 연결 모듈 불러오기
    let dbConnection = require('../db/dbConnect');
    // 데이터베이스에서 사용자 존재 여부 조회
    try{
        let sql = `select * from user where userid='${userid}'`;
        let [results] = await dbConnection.query(sql);
        if(results.length > 0){
            console.error('중복 아이디');
            return res.render('register_res', {error: true, msg: '이미 사용중인 아이디입니다.'});
        }
    } catch(err){
        console.error('select 쿼리 실행 중 오류 발생: ', err);
        return res.status(400).send('쿼리 실행 오류');
    }
    // 새로운 사용자 추가
    try{
        let sql = `insert into user values ('${userid}', password('${passwd}'), '${name}', '${email}', now())`;
        let [results] = await dbConnection.query(sql);
        console.log('사용자 등록 성공: ', results);
        return res.render('register_res', {error: false, name: name});
    } catch(err){
        console.error('insert 쿼리 실행 중 오류 발생: ', err);
        return res.status(400).send('쿼리 실행 오류');
    }
});

// 로그인
router.route('/login')
.get((req,res)=>{
    res.render('login');
})
.post(async(req,res)=>{
    // post data 가져오기
    const {userid, passwd} = req.body;
    if( !userid || !passwd ){
        return res.status(400).send('필수값이 입력되지 않았습니다.');
    }
    // mySQL 연결 모듈 불러오기
    let dbConnection = require('../db/dbConnect');
    // 데이터베이스에서 사용자 존재 여부 조회
    try{
        let sql = `select * from user where userid='${userid}' and passwd=password('${passwd}')`;
        let [results] = await dbConnection.query(sql);
        if(results.length == 0 ){
            console.error('로그인 실패: 아이디 또는 비밀번호 불일치');
            return res.render('login_res', {error: true, msg: '아이디 또는 비밀번호가 일치하지 않습니다.'});
        }
        let name = results[0].name;
        // 세션에 사용자 정보 저장
        req.session.userid = userid;
        req.session.name = name;
        return res.render('login_res', {error: false, name: name});
    } catch(err){
        console.error('select 쿼리 실행 중 오류 발생: ', err);
        return res.status(400).send('쿼리 실행 오류');
    }
});

// 세션 테스트
router.route('/info')
.get((req,res)=>{
    // 세션에서 사용자 정보 가져오기
    const userid = req.session.userid;
    const name = req.session.name;

    if( !userid || !name ) {
        return res.status(401).send('로그인이 필요합니다.');
    }
    return res.status(200).send(`사용자 정보: ${userid} / ${name}`);
});

module.exports = router;