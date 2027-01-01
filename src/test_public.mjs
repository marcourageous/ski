// node src/test_public.mjs：公開 repo 的檢查。原始碼不能有金鑰、私人網路位址或 email
import{execFileSync}from"node:child_process";import fs from"node:fs";
const rules=[["統計金鑰",/phc_[A-Za-z0-9]{20,}/],["GitHub 金鑰",/\b(?:gh[pousr]_|github_pat_)\w{20,}/],["私鑰",/-----BEGIN [A-Z ]*PRIVATE KEY-----/],["私人網路位址",/\b(?:192\.168|10\.\d{1,3}|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7]))\.\d{1,3}\.\d{1,3}\b|\.ts\.net\b/],["本機路徑",/[A-Z]:[\\/]Users[\\/]/],["email",/[\w.+-]+@(?!users\.noreply\.github\.com|github\.com)[a-z0-9-]+\.(?:com|net|org|tw|jp)\b/i]];
const files=execFileSync("git",["ls-files","-co","--exclude-standard"],{encoding:"utf8"}).split("\n").filter(f=>f&&fs.existsSync(f)&&!/\.(webp|png)$|^LICENSE$|package-lock/.test(f));
let bad=0;for(const f of files){const s=fs.readFileSync(f,"utf8");for(const[n,re]of rules){const m=f=="src/test_public.mjs"||f=="src/fonts/OFL.txt"&&n=="email"?null:s.match(re);if(m){bad++;console.log("FAIL",f,n)}}}
console.log(bad?`${bad} 個要處理`:`PASS ${files.length} 個檔案沒有金鑰或私人資料`);process.exitCode=bad?1:0;
