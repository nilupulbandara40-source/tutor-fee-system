# Azure CI/CD සකස් කිරීමේ පියවර

## Architecture

    git push → Jenkins (poll) → test → build → Docker Hub → Terraform → Azure VM → health check

Azure VM එක තුළ: nginx (frontend, port 80) → backend → PostgreSQL. පිටතට open වන්නේ port 80 පමණයි.

## පියවර 0 – Code එක repo එකට දැමීම
zip එකේ files ඔයාගේ repo folder එක උඩට copy කරන්න. ඊට පස්සේ:

    git rm frontend/build.log terraform/terraform.auto.tfvars.example terraform/.terraform.lock.hcl
    git add -A
    git commit -m "Add automated Azure CI/CD pipeline"
    git push

(`git rm` එකෙන් file නැති බව කිව්වොත් කලින්ම delete වී ඇත; ඉදිරියට යන්න.)

## පියවර 1 – Azure account සහ subscription
1. University email එකක් තිබේ නම් **Azure for Students** (card අවශ්‍ය නැත): https://azure.microsoft.com/free/students
   නැත්නම් **Azure free account**: https://azure.microsoft.com/free
2. https://portal.azure.com → Subscriptions → subscription එක **Active** දැයි බලන්න.
3. Students subscription වල පාවිච්චි කළ හැකි region සීමිතයි. Portal → Policy → Assignments → "Allowed locations/regions" බලා ලැබෙන list එක සටහන් කරගන්න.

## පියවර 2 – Jenkins ට Azure access
1. Portal එකේ උඩ **Cloud Shell** (>_) icon → **Bash**.
2. `scripts/azure-bootstrap.sh` upload කර run කරන්න (allowed region එක දෙන්න):

        LOCATION=southeastasia bash azure-bootstrap.sh

3. අවසානයේ print වන අගයන් 5 copy කරගන්න.

`Insufficient privileges` ආවොත්: university tenant එක service principal හැදීම block කර ඇත. Personal Azure free account එකක් පාවිච්චි කරන්න.

## පියවර 3 – ඔයාගේ PC එකේ Jenkins (test)
Docker Desktop run වන විට, repo folder එකේ:

    cd jenkins
    docker compose up -d --build
    docker compose exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword

1. http://localhost:8080 → password → **Install suggested plugins** → admin user.
2. Manage Jenkins → Nodes → Built-In Node → Configure → **Labels**: `rootless-docker` → Save.
3. Manage Jenkins → Credentials → System → Global → Add Credentials:

| ID | Kind | අගය |
|---|---|---|
| dockerhub-credentials | Username with password | Docker Hub username + access token |
| azure-client-id | Secret text | පියවර 2 |
| azure-client-secret | Secret text | පියවර 2 |
| azure-tenant-id | Secret text | පියවර 2 |
| azure-subscription-id | Secret text | පියවර 2 |
| tfstate-storage-account | Secret text | පියවර 2 |
| db-password | Secret text | අකුරු 12+ (`'` නැතිව) |
| jwt-secret | Secret text | අකුරු 32+ random |
| admin-password | Secret text | අකුරු 12+ (app login) |

4. New Item → Pipeline → *Pipeline script from SCM* → Git →
   URL `https://github.com/nilupulbandara40-source/tutor-fee-system.git`, Branch `*/main`, Script Path `Jenkinsfile`.
5. **Build Now** එක් වරක් ඔබන්න. ඉන්පසු `git push` කළ විට විනාඩි 2ක් ඇතුළත ස්වයංක්‍රීයව build වේ.

Docker Hub repository දෙක **Public** විය යුතුයි (VM එක login නොවී pull කරයි).

## පියවර 4 – පරීක්ෂා කිරීම
- Console Output අවසානයේ: `Version ... is live at http://<IP>`
- Browser එකෙන් ඒ URL → `admin` / admin-password
- Student එකක් add කර, code එකේ පොඩි වෙනසක් push කරන්න. නව version එක ආ පසුත් data තිබිය යුතුයි.

## පියවර 5 – Lab Jenkins
1. පියවර 3 හි credentials **එම අගයන්මයි** lab Jenkins එකේත් දාන්න. bootstrap නැවත run කරන්න එපා (secret එක වෙනස් වේ).
2. Lab agent එකේ `docker`, `terraform`, `curl`, `git` තිබිය යුතුයි.
3. Terraform state එක Azure storage එකේ ඇති නිසා lab එකෙන් ඒම VM එකම update වේ.
4. PC Jenkins එක නවත්වන්න (නැත්නම් දෙකම එක push එකට deploy කරයි): `cd jenkins && docker compose stop`

පැරණි local deployment containers තිබේ නම් ඉවත් කරන්න:
`docker rm -f tutor-fee-system-backend-cd tutor-fee-system-frontend-cd`

## ගැටලු විසඳීම
| Error | විසඳුම |
|---|---|
| `RequestDisallowedByAzure` / `...ByPolicy` | Jenkinsfile හි `TF_VAR_location` allowed region එකකට |
| `SkuNotAvailable` / quota | `TF_VAR_vm_size` = `Standard_B1s` හෝ portal එකේ ඒ region එකේ ඇති size එකක් |
| State storage හි region error | `LOCATION=<region> bash azure-bootstrap.sh` |
| `already exists ... needs to be imported` | කලින් අසාර්ථක run එකක resource; portal එකෙන් `tutor-fee-rg` delete කර නැවත build |
| Verify stage fail | Portal → tutor-fee-vm → Run command → `cd /opt/tutor-fee && docker compose ps && docker compose logs --tail=50` |

## වියදම සහ සීමා
- VM සහ public IP සඳහා credit වැය වේ. Portal → Cost Management බලන්න.
- Demo අවසන් වූ පසු: `az group delete -n tutor-fee-rg` (**database data ද මැකේ**).
- VM එක stop කර ඇත්නම් deploy fail වේ; පළමුව start කරන්න.
- HTTP පමණයි (HTTPS නැත) – සැබෑ student data නොදාන්න.
- db-password / admin-password පළමු deploy එකෙන් පසු Jenkins හි වෙනස් කළත් database එකේ password වෙනස් නොවේ.
- Database backup නැත.
