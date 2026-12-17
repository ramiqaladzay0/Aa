# FOCUS 30 — Cloud Build guide

ئەمە پڕۆژەی Expo / React Native ـە بۆ دروستکردنی IPA. نۆتیفیکەیشنەکان local ـن؛ سێرڤەر و Wi‑Fi پێویست ناکەن.

## گرنگ
- دەستپێکردن جارێک لە ناو ئەپەکە پێویستە و مۆڵەتی Notifications بدە.
- یادخەرەوەکان لە کاتی :00 و :30 دەردەکەون؛ ئاگادارکردنەوەی دووەم لە :01 و :31.
- نۆتیفیکەیشنەکان لە ناوخۆی iOS schedule دەکرێن، بۆیە ئەپەکە پێویست ناکات کراوە بمێنێتەوە.
- iOS دەتوانێت بەهۆی Focus، Silent، یان ڕێکخستنی ئاگادارکردنەوە دەنگەکە بگۆڕێت/بکوژێنێتەوە.
- iOS لە UI ـی خۆیدا ڕەنگە ناوی ئەپ وەک سەرچاوە پیشان بدات؛ ناوی ئەپ ناتوانرێت لەو بەشە بسڕدرێتەوە. Title ـی نۆتیفیکەیشنەکە بە دەقی داواکراوە.
- پڕۆژەکە IPA ـی واژۆکراو نییە؛ Cloud Build دەبێت build/sign بکات.

## Cloud Build / EAS
1. پڕۆژەکە بخەرە GitHub یان لە EAS Build upload بکە.
2. لە `app.json`، `extra.eas.projectId` بە project ID ـی خۆت بگۆڕە، یان ئەو خانەیە لاببە و `eas init` جێبەجێ بکە.
3. `eas build:configure` و پاشان `eas build --platform ios --profile preview` جێبەجێ بکە.
4. بۆ iOS build، EAS پێویستی بە Apple signing credentials / provisioning profile ـی گونجاو هەیە. سێرتیفیکەیتی ESign بە تەنها هەمیشە گونجاو نییە بۆ Cloud Build؛ بە تایبەتی provisioning profile ـەکە دەبێت bundle ID ـی `com.rami.focus30` و entitlement ـی گونجاوی هەبێت.
5. فایلە نهێنییەکانی `.p12`، `.mobileprovision` و password لە چاتدا مەبنێرە. تەنها لە داشبۆردی build ـی متمانەپێکراودا دایانبنێ.

## Dependencies
`npm install` پاشان `npx expo start`.
