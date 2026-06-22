git reset HEAD~1
rm ./backport.sh
git cherry-pick 813d41e755743060e2d5887860feb0a2ea4c202d
echo 'Resolve conflicts and force push this branch.\n\nTo backport translations run: bin/i18n/merge-translations <release-branch>'
