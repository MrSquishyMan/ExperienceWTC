# Book 5 (WTCI-000016-L, 5-AB1) rows SA-11, 12, 13 and 14 (Floors 3 - 6) name, read on the page images (v2.10.11, v2.11.0; docs/readings/f3_6_sources.md).
# p n = the PDF's page (the TIFF is n + 36).  A row: number, type, Fy, shape, left support, right support, studs (3/4" x 3"; 'B' = mark B); left = the west end, or the south end;
# of a diagonal its west end.  The rows of all four floors in one table: a number is one beam in the book, whichever floor it stands on.
R = {}
def r(no, typ, fy, shape, left, right, studs=None, rem='', size='', page='', pl1=None, pl2=None, stud=None):
    R[no] = dict(size=size, type=typ, fy=fy, shape=shape, pl1=pl1, pl2=pl2, left=left, right=right, studs=studs, stud=stud or ((0.75, 3) if studs else None), remark=rem, page=page)
def L(page, rows, **k):
    for q in rows: r(*q, page=page, **k)
def T(page, text, fy=50, typ=100):
    """rows as 'no shape left right studs'; a shape with '/36' has that Fy; studs '-' = none, a trailing B = mark B"""
    for q in text.replace('\n', ';').split(';'):
        v = q.split()
        if not v: continue
        no, sh, a, b, s = v; f = fy
        if '/' in sh: sh, f = sh.split('/'); f = int(f)
        r(int(no), typ, f, sh, a, b, None if s == '-' else int(s.rstrip('B')), 'studs mark B' if s.endswith('B') else '', page=page)
TUBE = 'standard structural tubing 6 x 4 x 1/4'
T('p6', '10 14B26 283M 172B -; 12 14B26 283M 170C 18', 36)
L('p7', [(66, 600, 36, '6BX15.4', '451', '451')], rem=TUBE); L('p8', [(67, 600, 36, '6BX15.4', '451', '451'), (68, 600, 36, '6BX15.4', '451', '451')], rem=TUBE)
T('p10', '153 9CH13.4 17.4K 17.4K -', 36); T('p23', '598 8B13 17.4K 17.4K -', 36); T('p26', '676 8B13 111K 111K 8', 36)
BX5 = dict(size='16X5-1/2BX', pl1=(4, .375), pl2=(16, .75)); BX4 = dict(size='16X4 BX', pl1=(2.5, .375), pl2=(16, .75))
L('p39', [(1124, 204, 36, None, '450', '480'), (1125, 204, 36, None, '206A', '375A'), (1126, 201, 36, None, '480', '450'), (1127, 201, 36, None, '375A', '206A'), (1130, 201, 36, None, '375A', '247G')], **BX5)
T('p39', '1128 12B16.5 26.5K 26.5K -; 1129 14B22 26.5K 26.5K -', 36); T('p44', '1277 12B16.5 26.5K 26.5K 15', 36)
L('p57', [(1710, 200, 50, None, '247F', '294B'), (1711, 200, 50, None, '247F', '294B'), (1729, 200, 50, None, '372A', '282C')], **BX4)
T('p57', '1706 16B26 283I 337B -; 1730 16WF36 803A 806A 10; 1731 16WF40 807A 806A 19; 1732 16WF40 208F 806B 19; 1733 16WF40 805A 208F 11', 36)
T('p58', '1734 16WF36 208F 807A 8; 1735 16WF36 803A 26.5K -; 1736 16WF36 805A 807A -; 1737 16WF36 803A 807A 10', 36)
T('p61', '1852 12B16.5 175A 26.5K 15; 1853 12B16.5 26.5K 26.5K 15; 1854 12B16.5 26.5K 26.5K 10B; 1855 16WF36 810B 26.5K 20', 36)
T('p64', """1937 8B13 111K 111K -; 1941 16WF50 802A 800A 8; 1942 16WF78 800A 26.5K 19; 1943 14B22/36 26.5K 26.5K 19; 1944 12B19/36 111H 26.5K -; 1945 16WF50 801A 804A 19; 1946 16B26 26.5K 803B -; 1947 16WF40 804A 803B 10
1948 16WF40 801A 803B 10; 1949 16WF78 800A 26.5K 19; 1950 16WF50 801A 804A 19; 1951 16WF40 803B 804A 10; 1952 16B26 803B 26.5K -; 1953 16WF40 803B 801A 10; 1954 16B26 802A 801A 10; 1955 16WF78 804C 800A 18
1956 16WF50 800A 801A 8; 1957 16WF50 802A 804C 15; 1958 16WF36 26.5K 802A 15; 1959 16WF78 804C 800A 12; 1960 16WF36 26.5K 802A 15; 1961 16WF50 804C 802A 18; 1962 16B26 801A 802A 10""")
T('p64', '1964 16WF50 382A 294B 15; 1965 16WF50 294B 282C 15; 1966 16WF50 337B 294B 15', typ=404); T('p65', '1967 16WF50 294B 382A 15', typ=404)
T('p65', """1968 16WF50 382C 287G 39; 1969 16WF50 287G 287G 39; 1970 16WF50/36 287G 287G 39; 1971 16WF50/36 287G 287G 8; 1972 16WF50 287G 287G 39; 1973 16WF50 287G 382C 39; 1974 16WF36 26.5K 287G 15B; 1975 16WF36 170B 287G 15
1976 16WF40 307F 287G 19; 1977 16WF36 26.5K 287G 12B; 1978 16WF36 26.5K 287G 12B; 1979 16WF50 800A 801A 8; 1980 16WF50 802A 800A 8; 1983 8B13/36 17.4K 17.4K 11; 1984 16WF40/36 111A 111A -; 1991 16WF40 335E 805A 19""")
T('p93', '2913 16WF36 377A 377A 8; 2921 16WF36 377A 235B 15; 2922 16WF36 377A 235B 15; 2923 16WF36 235B 377A 15', 36)
T('p93', """2915 15CH40.0 383A 375A -; 2916 15CH40.0 375A 375A -; 2917 15CH40.0 375A 376A -; 2918 15CH40.0 376A 375A -; 2919 15CH40.0 375A 375A -; 2920 15CH40.0 375A 383A -
2924 16WF50 382B 810A -; 2925 16WF50 401C 401C -; 2926 16WF50 205H 812A -; 2927 16WF50 812A 205H -; 2928 16WF50 401C 401C -; 2929 16WF50 810A 382B -
2930 16WF50 382B 810B -; 2931 16WF50 401C 401C -; 2932 16WF50 205H 335E -; 2933 16WF50 307F 205H -""")
T('p94', '2934 16WF50 401C 401C -; 2935 16WF50 810B 382B -; 2958 16WF50 382B 811A -; 2960 16WF50 205H 813C -; 2961 16WF50 813G 205H -; 2963 16WF50 811A 382B -; 2964 16WF50 382B 811B -; 2965 16WF50 811B 382B -')
OB = dict(size='16X8 BX', pl1=(8, .5), pl2=(15, .5))
L('p94', [(2936, 252, 36, None, '383A', '382B'), (2937, 252, 36, None, '382B', '382C'), (2938, 252, 36, None, '382C', '382A'), (2939, 252, 36, None, '382A', '382B'), (2940, 252, 36, None, '382B', '383A')], **OB)
T('p94', """2941 15CH33.9 794 791 -; 2942 15CH33.9 791 410B -; 2943 15CH33.9 410B 791 -; 2944 15CH33.9 791 794 -; 2947 8B13 17.4K 17.4K 11; 2948 8B13 17.4K 17.4K -; 2949 8B13 17.4K 17.4K 8; 2951 8B13 260C 260C -
2950 16WF96 377A 377A -; 2959 16WF40 208F 806B 19; 2962 16WF36 811B 26.5K 20""", 36)
for n in (2941, 2942, 2943, 2944): R[n]['remark'] = 'see plan'
T('p97', '3055 16WF50 812B 205H -; 3057 16WF50 810C 335E -; 3058 16WF50 205H 810A -; 3060 16WF50 205H 812B -; 3061 16WF50 812B 205H -; 3063 16WF50 812A 335E -; 3064 16WF50 307F 812H -; 3066 16WF50 205H 812B -; 3062 16WF40/36 208F 335E 19')
L('p97', [(3056, 252, 36, None, '382A', '812B'), (3059, 252, 36, None, '812B', '382C'), (3065, 252, 36, None, '812B', '383A')], **OB)
L('p127', [(4036, 252, 36, None, '383A', '812B')], **OB); T('p127', '4037 16WF36 26.5K 26.5K 20', 36)
for n in (2926, 2960, 3057): R[n]['remark'] = 'detail 474A right end of beam'
for n in (2927, 2961, 3058): R[n]['remark'] = 'detail 474A left end of beam'
for n in (2932, 3063): R[n]['remark'] = 'detail 405 right end of beam'
R[2933]['remark'] = 'detail 405 left end of beam'
R[2960]['remark'] += '; right: see 6-AB5-3'; R[2961]['remark'] += '; left: see 6-AB5-3.1'; R[3057]['remark'] += '; left: see 6-AB5-3'; R[3063]['remark'] += '; left: see 6-AB5-4'; R[3064]['remark'] = 'right: see 6-AB5-4'
# the welded 16 x 8s of rows 500 and 1000, four makes (p65, 92, 95), no studs
MAKE = {'a': ((8, .75), (14.5, .5)), 'b': ((8, 1.125), (13.75, .5)), 'c': ((8, 1.25), (13.5, .5625))}
for no, mk, a, b, pg in ((1985, 'a', '378A', '814A', 'p65'), (1986, 'b', '814A', '378A', 'p65'), (1981, 'c', '378A', '814A', 'p65'), (1988, 'c', '814A', '378A', 'p65'), (1989, 'b', '378A', '814A', 'p65'), (1990, 'a', '814A', '378A', 'p65'),
                         (2886, 'a', '378A', '815A', 'p92'), (2887, 'b', '815A', '378A', 'p92'), (2888, 'c', '378A', '815A', 'p92'), (2893, 'c', '815A', '378A', 'p92'), (2890, 'b', '378A', '815A', 'p92'), (2891, 'a', '815A', '378A', 'p92'),
                         (2987, 'a', '814A', '378A', 'p95'), (2988, 'b', '378A', '814A', 'p95'), (2989, 'c', '814A', '378A', 'p95'), (2994, 'c', '378A', '814A', 'p95'), (2991, 'b', '814A', '378A', 'p95'), (2992, 'a', '378A', '814A', 'p95')):
    r(no, 300, 36, None, a, b, size='16X8 BU', page=pg, pl1=MAKE[mk][0], pl2=MAKE[mk][1])
for no, a, b, pg in ((1982, '817A', '379A', 'p65'), (1987, '379A', '817A', 'p65'), (2889, '816A', '379A', 'p92'), (2892, '379A', '816A', 'p92'), (2990, '380A', '889A', 'p95'), (2993, '889A', '380A', 'p95')):
    r(no, 220, 36, None, a, b, size='16X8 BX', page=pg, pl1=(7.25, 1.25), pl2=(16, .375))
