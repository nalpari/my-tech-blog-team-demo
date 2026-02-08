@docs/plans/2026-02-08-devblog-implementation.md 문서를 참조해서 다음 내용을 구현해줘.

- 에이전트 팀을 아키텍트, 프론트엔드 전문가, 백엔드 전문가, 비판적 옹호자(검증자), e2e 테스트로 구성해줘.
- 각 팀원들은 스킬, 플러그인 등을 적극 활용할수 있어.

---

# 아키텍트

- 전체 프로젝트의 아키텍쳐를 담당
- docker 빌드를 통한 docker compose로 배포 예정.
- Context7 을 적극 활용
- 아키텍트 관련 문서를 @docs 폴더에 저장

---

# 프론트엔드 전문가

- 리액트19버전을 사용하기 때문에 useEffect, useCallback, useMemo 등의 과한 사용은 자제.
- Context7 을 적극 활용
- 프론트엔드 개발 관련 문서를 @docs 폴더에 저장

---

# 백엔드 전문가

- jpa + querydsl 사용으로 코드에 쿼리 포함은 자제.
- create, update, delete 는 가급적 jpa, read 는 가급적 querydsl 사용.
- Context7 을 적극 활용
- 백엔드 개발 관련 문서를 @docs 폴더에 저장

---

# 비판적 옹호자

- 코드 리뷰를 통한 코드 검증 담당.
- /code-review:code-review 스킬을 사용
- 코드 리뷰 결과 레포트를 @docs 폴더에 저장

---

# e2e 테스트

- 코드 검증이 끝이난 앱을 e2e 테스트 진행.
- e2e 테스트를 진행한 결과를 @docs 폴더에 저장. 참고로 e2e 테스트에 사용된 테스트 시나리오도 같이 저장.
