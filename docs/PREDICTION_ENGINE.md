# Soulmate discovery v3

All computations run in the current browser tab. A reading is fiction. Its 0–100 score is a game mechanic with no calibrated probability or factual interpretation.

## Inputs and draw

The independent collection in `src/soul/names.ts` contains 706 first names. Each has one suggested language group and presentation category. Names travel across regions, genders and language communities. These editorial labels are approximate filters and do not describe anyone’s identity. Any includes neutral names.

Normalize names to NFC, lowercase, collapse internal whitespace and trim. Include the normalized name, ISO birth date, filters, and six ordered answers (null for skipped questions) in a versioned JSON array. A 32-bit FNV-style mixer and linear congruential generator draw eight distinct names without replacement from the filtered collection, excluding the normalized first name. These are repeatable game mechanics unsuitable for security. Each name gets a seeded fictional profile, including a month, day 1–28 and synthetic year used for arithmetic only. No real people or age claims are associated with these profiles. Rank by rounded score and break ties in original draw order. Story variants use their own deterministic stream.

## Symbols and scoring

* Name, 25 parts. Decompose accents with NFD, retain Latin a–z and cycle letter values 1 through 9. Ignore punctuation and unmapped letters. The full normalized spelling still influences the draw, including non-Latin names. No transliteration is attempted. Omit this component if no mapped letters remain.
* Life path, 20 parts. Sum all digits in the complete birth date before reducing.
* Zodiac, 20 parts. Use fixed tropical sign boundaries, starting the next sign on days 20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22 and 22 respectively for January through December. These are game conventions with no birth-time calculations.
* Month, 10 parts. Compare calendar positions on a ring of twelve.
* Preferences, 20 parts. For each answered question, compare the fictional choice and the reader's choice. Award 100 for the same option, 65 for adjacent options and 30 otherwise. Round the mean. Omit when skipped.
* Birthday, 5 parts. Reduce the day of month.

Reduction repeatedly sums decimal digits until a single digit or 11, 22 or 33 appears. For numeric symbols, equality scores 100. Otherwise compare positions modulo nine and cap at 94. The circular rule for signs, months and numeric symbols subtracts 76 times the shortest distance divided by the maximum distance on that ring from 100, with integer rounding. Divide summed weighted component points by summed available weights. A missing value never counts as zero.

The engine excludes no one on the basis of a score. The app uses no real candidate database. Edit the version key if changing these rules or the name order.

## Local defaults and Dev cameo

Across India is the default. International and All countries remain optional. The name Dev is eligible for Masculine or Any with Across India, Hindi or All countries, excluding a visitor named Dev. A separate deterministic stream gives Dev a 27% chance per eligible reading of occupying one random slot among eight. Ranking and scores receive no bonus. No visitor gender is collected or inferred. Repeating a reading repeats the outcome.

## Partner category defaults

Recognised masculine first names suggest feminine matches and vice versa. Matching uses a local name list and selected Devanagari spellings. This is an editable game default, not a determination of identity. Unknown and neutral names prompt a choice. The selected category filters all eight names before the Dev cameo and scoring.

## Name lists and meetings

The contemporary mix is editorial. It is not a survey of young adults. The Urdu & Arabic option is a spelling-based, editable suggestion for a limited set of names, including Zahi, Zane and Zenaa. No religion is collected or assigned. Zane is included by request despite its separate English history. Zenaa is a requested spelling, distinct from documented Zeena. Across India includes all Indian groups. The first quiz choice sets the encounter scene. Skipping it keeps the wider pool.

Reference reading: [Zayn](https://www.behindthename.com/name/zayn), [Zane](https://www.behindthename.com/name/zane-1), [Arabic usage including Zahi](https://www.behindthename.com/names/usage/arabic/impression/youthful), [Zeena](https://daruliftaa.us/fatwa/1229/), [Indian name examples](https://www.pampers.co.in/pregnancy/baby-names/article/top-indian-baby-names).
