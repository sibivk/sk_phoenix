// Talking hero portrait. Click the About heading/text, one Core Capabilities / Areas of Focus item or an Incarnations card: the portrait appears (left of the
// section on desktop; above the About text / inside the tapped item on phones) and reads that text (pre-recorded
// voice), background music ducks, then all goes back. The picture itself talks: lips part along the seam where they join, teeth,
// chin and beard drop with the jaw, mustache lifts, beard hair flutters, head sways and nods (glasses ride along),
// jacket breathes and shifts, the shadow in the left lens drifts slowly left and right, and the sweater folds slide with
// the zip pull, which bobs with the breathing and the voice.
(function () {
  // Per recording (assets/<name>-voice.mp3), 30 frames a second, levels 0..62 as 'A'..'9': mouth open, mouth wide
  // ('/' = lips pressed, p/b/m), loudness.
  const TRACKS = {
    about: ['AAAAALRPSUVPMOHCMRUVTVOMRSONSUOKNGDSaeZUGCBCDGLRRILUjpUmy3jXOTecZNNXcYOMRmlSbgloeYRQXaoifWQNNQRJEKDBAGINPRPHECBAAAAAINVgk1+odeaYXXVXMTVKKJINXcTOZffcZWTKFMRRJECBBLXcOPVcdfhbZYWWcfgKQTVSUPMOMLUOKORbfhjaSQPQFBDFQRQQQXaaQKOVVTSVcfeaZWZcdccdeeecbcIJJKKFCBBAAAAAAAAAAAAIPLJMNXcZYOHisu6oaWVSSdqxpZTPPYcaWPNhsvqheYTRTVWnzPFIQRUYUSJMNPNMLLLWLFDBBAAPWu6+rgWRQRSSUROSUVWWacaZYYWVUTSJFCBBAANZZMGMZfihUXTUbcZVKFDBYoiRUVWWSOWbZXWWTQWaeTZaYUPMOPPHECBAAAACDBGIJPRPFNQTabNIIJPOMQPIKJJJJQTUUZaXWWVXHCBOJFEVdfPINRSaefbXUSSUXQmxjdZVVdhcVTPMKIDgk1++shgebZTQONLGDBBAAAIXeiefikkiRbgjhefdPjdSLGDILMRSNKINOjsnmiiaVGCBHDCIPVZbdZXVKTcSMVbdbVPINOOLFHLOMMOMMfqqnjgQFBAFGDCBAAAA',
      'hgggfffjluzyx13/rqx1wtuv03456620vsrmjihg///mqsqw13vqnmlkkkcYeVQLIGRXackmnfaXVUUTchkmkjjkktz24vplih///jlqtvqnqtnkikmuz2vqomldYcow0vtvwxrnodXacdlpljhggffffffffffffffffffffffjsyusnki/rxuz20yuz2urpgajpsvz2456//ZQWZcdeeghnrmjhgggfffffffffffffffffl/eZmvvw03mdeeeilmeZmv02wsnkihkmmmllkktz24yuuuuusrfYbdeeilprstuusqqppmll//nZQajtykikilmnoomllkkkkkkkkkkmnnodXURisy24566xrnljhggffffffffffffffffffffTYbcdfqx1tprstuuusqqonkisy1wtrmjinruvqfYbdeijjjjkkklmmnvvtis/YQacdlpsuz24566720yxusqpljhggff///fmqsnkihggfffffffffffgUTTchggjpsy2w13xt/mlkkkmnkihgjty24vqmjhgggfffffffffffffffffflmnnYQLIGUckpsqqsttuuupm///VOJHFEQXchkptvwsqmjhgklqtrqfqxtz2nv0tpnmlkkk///aWUPMKJJI',
      'AAAAAfbU+++++eBS++++q+w++yEP++7jeCB+++YK+2OFE4++lCK6gcCpyvtZLQ4+uCF++WHG++VCXYhh0oMc++lDDWEJScQBBLOMPLKIKODABBAAAAAAjrDWU+++++++++1dBjjCDFFP++++++ueXPHBCPULBAAAAX4zEGk5sw3+++x++++e+++f+++mDG+45+++37+jLXYqkWWhrSHKN0+yRENmRHLc31pTZOltqmkpssrieOGPOIEAABAAAAAAAAAAAAAe+++JF7+++bCwmf++Pr0gri++UEXUr+2kOEI4+yfDLscf2+qqxTFi3k8nijCGWOMILGQJBAAAAAAED++++5OOw+9++YN+++++++ppaZROQLIAABAAABh9bEFK+++vprHY+++kCBAAv+NBE5++tU36+57+dZry+4sjYQMJJJFAAAAAAAAMQBFL+++XOro++qCE0++RMvdBS+++++92xypWbbYidlnsRBI++yCBMUP23vXNHHLXt+++++bK++++elKH34+xS++++84thdaSQOIBBAAAAAF+++jw+++uE+++skvkE++6eCANNR312qUqb+6ZcRYTPPNVOBASw+++++0NCj++30+2igGBJiXDBFbjNbdGGhkVOGECBPUPEAAAAAAA'],
    cap1: ['FNSNq4+rhbZYXVVXQMPQIKOTWGGGHEILWaow023xmZUVWWHQPMLOYXTROTgmprsshXUSPHECBAFLRUTTTaeghhhYRUOMKWZXXWUTKFCBBAANYcOQXbYvjdPELWSTchdYegdYbgjkgZZZZXVKRXcacaYacaNRbgiiKDIKLMNNOPNMUXWHLNQPEBHECBAAAAAAAAAAETaeysm2++reaYXcfcdfgUNTRPYeiZNPOMPTUQIJRUkuzldZUQPKHJECBBAAAAOLKUXMRSYfikklllljhRSZWLXeghiikkibOQSSUUGCDUbNHDCTdOMMRUOJMLGJSNQOHUWUPRWbcVXVRJJMQYYahprcTOPOHLPQNHDCBAAAA',
      'qx1ztpnv03xtz24vww030vtnk/orpnmmprttuuuuusrqpp/qx1wxx1wqnlZSOMKJHFEEEDQXluz245pgacdeeffjlmqtuokihggffffffffffffffffhrmj/rmnvplihggffffffffffffffffffffffffffffff//bov0v034vtnki/ggfj//ggfghosuz24xtuvplijjjjkklnnookihggfmqnlkptvwxx13566zvstuuuusqqpppstrqpgajpsvwwwpljhggfffffffffffffffffffffffffffmruv//mlkkkpsonluz241z245wqtrhijilcdeefiiiilmnoqstuuujcXacdeefjlmuz2456',
      'H5+++++++++++u1w++riCRuiigcWQBguVR7++++mMMe+++2hWEIJ34hJDn++++++sKaYJBAAAAFq++7+++++++7cH++++3nQXVMLFAAAAABd6yDIp7Z8+jBAl8by++gK+3dNt+++lLfeaWLEZrzboaYlqbBS8+90rkdVSXZShdDHsnbPIKUUTQDAAAAAAAAAAAAAW++++OJ++37p+++++mw++nisLFy++HBLTLs81SBFJE2++++ziNYVNJCBBBAABCl+xuhCVPs++++++++yvFNyME3+2323+6vUCLRMVQMLJPLBAAAORAGP++sWYLAH0+teCKrmTSr6vbvaHAGcwWGKhzscWJIFCHROLCAAAAAAA'],
    cap2: ['Ady8+shhhhhcZYUSVTKLp4mTQRNSXVZZZYUKFCBJPSRbbOHQZfggaNVWLPLNbhWLFDBBHRZYdhjkllkfchjkllldhjkieaNHDCQZdddOHMQONMLLLFCAAPQVZbcZXXXWTLIPTUOKITVekmophfbWUUTTRPSWXYPLIHKLKFDBGJKKFDBBAAAAAAAAFKJIn3+rgbZYWLPVbSOSRSUTTTRSTVMIGHMYfikZXWQNEBDBBRZdfgeXTMIOQIECBAAAAKWbWTbgfdJDLPnjhuiZTSbOlwzvkSNMMQSSScpr5naUQPKHKLLLMGJPXbZWUSPOZgfXUSVVSOSWWTSRQOJHDBAA',
      'hijjjlmjihgjty24vqpghiilihbcdihggfffffffffffffffffffffffffmnmlmuvsy2uokmjhgggffffffffffffffffffffffffflmemrx13nv03///iosuww13566620vsrpooqstuuuupmlkmnnkihggffmqsuz245yusqqaRLIYiVOKHFTjtyuromluz2xtrqmjhnrx135odeefjlmmmeZjpsuz2456//ZQWZcdeefghnrmjhgggfffffffffffff//ZWcfhisy14pgbXVUUTSisy2wtpnmluz2452z2456wrnljhgklneZSOLIGFETbgnruvwrnlqsu///',
      'As++++++++++++nhtVCb++fBEQOdvuqfcXGAAAAGWSH9jCEc4+0vREqWBMpeWSIBAAAAJs++3+++++5eh++++++S++7zfWEEDCq4ynPBAFTRONLMIBAEqzIhoon5++++hED++943mRDenhlku8lWnxvVDEXnlkkkaVTNHCACJOLEAAAAAAAAAAAAHd++++++++++yCSu++++lt+++WGS2+PLKIy++++e03LDYjOBA9++++qQQUQNKDBBBBBBBS0zHI4+rk1i++1HEv+gVpYB++0hGAHNL1zvsOpZ+4ZWPWURPRPOEADe54dwqhcirxcYdWz5hKSgXEJNLHIGAAAA'],
    cap3: ['AKQRUUVWWWUVWacWTSRQZcdfghhhhhYfltsoUKFJLLGIOWYQPPkongQWQQTVu0oWPXVRURKITtznjLDBHNQPOKadOHECBAAPXcy8SFCSSSSTRXZdaWYbddYWVUSLGFFNSTTUTWUKFCBBAFetbSluz1334gVPagikfQPONSUVVTSURNXgZMLVWQIELQRSRRRTTJFCBBAAAAAALYfgghgjdZw7+++++qfXLNMPTVVUGCUcehYSTPHUfqvoVMIHPSURPfemrpdVKFDBBAKUZVMIGDUdhjklllklkkfYYbbeebNHPVVLTXXVYcfeaNQSTSRJECBBAAAAAAA',
      'mnodpwtrx1nv0tonmmmljhgggfffffjjjjkkklndXluz2uponmprttuusqqpnmlmmjihgjoromllk///jpsomqnmlkkkkkkkkkkk///gZUSQPWZcdeefffjlmnortuvplihggffffffgaXVUfmprttuuuvvwwxxxxyyusqx13xuokdkomkbdeiokihggffffffffffffffffffffffflmnmlkkkkkmnnov0v034p//psuww1356qhbYWchnqqppfaeghijjilmndXacdeelqsnkihggffffffffffffffffffffffffffffffffffffffffjluz2xql',
      'A0+++4+++++++++++++2+3y++++++8cQYkYNBBAbjMCG5+vSx5+qdHAMMh+++sDI+5UDgaEe++qCGSYTUOMJKQXHBBBAAAAEGL+++u1+++++pzq+fSn23vw3ysmMCPVQZSOPOeHBBBBAAR2++++++++++++++++9jBDUU8++1qibFIVmVCL2gKACNQKNIIJQMDAAAAAAAAAAX++1x0ue+++++++++XycBcNt++++++++x6FQvMCSgzyQEEEc+++mjdEccTQHABAAAAXw3NDJFD++++++++7+57fHdrgyqbDEbiTFklVNhyzqVDMSOJIEBAAAAAAAAAA'],
    cap4: ['AHUbZXPKKORsmTJUZXXXWWacXv5picXQNNJINQafedVRNHCBACEMGKOPVZbQIEGLOjebpw0leagaTROQRSRVQIECBBPYdfJSbddWSOMKFDBBAITchicbdfhjkjdbfdaXVUZdbNHDCBIQWOWabNPagiaNPTUdfaNHDKXeijWOKMNMMGDHUbeZcfaYPKKdliRVemjjlfcirtZPKHDEFFHECBAAAAAAAAAADNSSOdlnqrssjfcbbXWNJHXv7++mXcfgeZRSRIJDBAjtz8+++tiYTQOOPPQPIECBAHMZfdYUVWWWQMZfikklllkkeaYYWLQTUSJEOXZXWNSUQONGDCBAAAAAA',
      'ffffjlpsrgaegiiiilmuz2upghiWOZmv0tqpfajpsuz245///XOVZbdeeghnronmmprttuusqqlneqw135yqx13xurmjih/nruv034ndeefilihggfffffffffffffffffaXVUTSbggffmjihggfffffffffffffffffffmqsy2456zvolihggjlqsuuuuuuuuuuuuuuuuvvwwwwwwtijjjjlcdeihjllnnoobTPMKJJGFEEEDDVgmllkkklmjhgggjlmno///ijjjjkktz24566xrmjikpsqqgnruz24yustuolihggfffffffffffffffffffffiYRMIGRXajsy2ujc',
      'AF+++24ML+++HBB+++++++++++4+++rEFFm+7965riWTGBMZHFiVBERKr+3bBBL++9HG9++++++3XaRttpneMBAAABy++++h8smeYMOIBBAAAFr++3Xfsy5++0Ye2jWPMNNREBBBBBHktoouiCH+++HBLVW+zVEEEF7+++0nbaUNNBAJ9+8Y0+++YZ+wrRAHhrVXhIGj4ucRJHBOZSFAAAAAAAAAAAAB2++pH++1+++++++++kuLJXR+++++++++vSExeBDV+++nr933+++aYXSWQNQGBAAABY5++kqo5++++++++++++955cXTbRCTVSFEFXwlURROLKIHBAAAAAAAAA'],
    cap5: ['FNSMKXeicfXTGCMROOVZdaXPagJFGKMRZdVPJGLPagikjbVSPNEBDECNSRJMWaZVPMONGHblmlty1tocZXUholiVYYWUPHCLPPIECBAAGHLSVQIGIIPTcbeijeWWWVRQSRLIIWbdZXVVUTTSJFCBBAKVdhjgVPETTXUUTaZMTdjeTONQQQQRWVaWRONLKNOOOPMGDCBAAAAAAAAAVmvjcZTQNSUVWWWWWWSl28iYNKKo3nfXMOUbYTTSQRiphRbkZSRLIGKLFIKJIJVbcZXRNQLFFOTKFKTcgcYWbdeebOEBBAAGLRUVVSWZVKFDBBGMRTXeYRNQTSQRQYbcceefZTQRWYYXTQRRRRQNLIJJFCBBAA',
      'qx1vsuwwtnki//rx1upmjikpsu/oeTNJSXeikldYiosuw03456//ZQWZcdeefghhnrpnmmprttuuuuusrqpnmlkljhggjl/hggfmqx13ndeefilpsurqtvwxxx13566zvsuvvpljhggffffffffffffffmrnrt/bTPKHKSXainqshbov03420zy2456oeeffffjlprstuuuuuuuuuuusrqpppoooooooooomlluzuvvrov03volilmnofZinqsturqpsuv02456oeXacdeeilmqsuokihggfffffffffff//mruz245yusuww1356z2456wpw135yusqqljhggffjlmjihggjlkjihgjlqx1351wtn',
      'E++l++++++IF++++PI4+6jzk++pBEROz+5UGFEx+++++5pgaUKBETNBgjMCG4+tV347kCJtvgc4+8dbd88kbeJG8siVQDAKYUHBAAAACaGIljIBS+++++e2++bc++1VbyiQX45xtRTOTPLLMBBAAAAQt+++++++lGWco+7hCHijHHLUrmkgMhSvlRQMPKIHHELGAAAAAAAAAAAAAk+++++XTL8+++++++9Zq+3ETIp+++++iBJn+8bson+1vJCdrcOgPTSTQCHRDFM8+wdYJJrXCXVcEEFk+7ZTRxswraDBAAAAMl+++8YijIACCAAOs+53+tEDr+lepg7xwx213uSUOqnhcbWWVMLIIGIIFBAAAAA'],
    cap6: ['AAMOEKSWYXeicZYXXWYQMQRUUTNJGKMPRSRSFCAEFDBEGISUdhhYXVRSSSbZcRQRSQQOQPOWXfkZUNJEJNPMGDRZdYWSTRPHECBAAAAAAADGHIHLNOPWaRNKDBIMMMNNMIECBBAAFLYfikklliRIUdhjkllgeYMGQXYROKIaimmkfVPKHKFDBAAAAAAAJXeifeecgjkllllliKDBcmjiZVWUQROEBdolktgWQQTVZaURRPPNLDBjvx4neZWUROSadfWUWLFPWWLOHRZcYddZYXVTSRRNLMMLGDBBAAAA',
      'aXVU/iVOKWhov0v034vww0355620yusnkihg///mqsbRLHYiosuwwxkdYVhnrqganv0vshbjnqsqqsuz245oeeeffjluz2456677777730yxxxwxxxxrortu//mnv03452z24566zvolihggffffffffffffffffmrurqpofaXVUUTSeljhg//ffffjljhggfffffffffffff///mprtqov0345//rstuusqx135wqnoov034//mllkXPKWdikihggjhgggffffffffffffffffffmrqfUNJMOgrnllk',
      'ABDx++++++++++++++wqy0v+4tqEFbUTRSOPDHu0eBAb++kZ++xETPc+++5Xwoq+qdcSsohPHekcakJAXpmMBC4++pzbzgQBABAAAAAAAAX6++dEEEE++++fmmdjMRbSPIBBAAAADn+++++++tECx+++++8lnJBCfqgKI0rkhgaVGQMJFEAAAAAAAAAAJ8++lsqe++++++++uNi3+wTX+++xRrPGc+1Xb6sVHk+++yOXjaYQGOk8ti0tqostcId+68WMYDEbnVBGFh0rS0rTWVOLHHFEMOJDAAAAAAAA'],
    focus1: ['AHPMKQRcgfeaSJFRs59v3+pdOOSONPQPILQSUWUSQPMKUXTUZRNPQQQkutikuzlSORSaegJSXTPSSjqqnqNVVYVPPPPTUVUTZddYVXWTJFCRhz9++ticZXWYVTKFCOKJVTJFLRUVWQNQQMGWcZNGLUWUKNQaYTdjgeYTQOMLOSUKFCBBAAAAAAAAJScgjk1+qomZQMEUdcYdfbVRQWceXVZdaYXXXWSRPOMGDCBAJRXTRUVWNGGPRagjkllkbYZficZdbYYXVUKFCBBMXefefcfiKMq24kZddcSOMNekXMGDBBAAAAA',
      'ffjorqghiiiluzsomllkkkcYVadpw13xuvwxxxroooeXacdeelqonmmprttuuusqqpffff/mrx13xspnll/hggfajpsy24ndeefilihgjllkkkkkkmnnoookihggffikptvw035yuz245pgfffffffffffffjlZSOMIGFETbdeefffffffffffffffffffhilqtpst/suppljlmlkjhgggffjlmnoov03456oeXacdeefjlmqtuokihggfffffffffffffffffffffffffffffff/ZeghsyleZWluromv0y24vpmllk',
      'AG+++++RN+++IBB+++1Kz++0CHnETjnaBERTTaXTWZJD1oKY2++++++++qEe+++CD0+++++kjeQyukgWNZvzZqTFGEE7++++260ynkZJBAAJg7+++++++40qOPBACk181GAAs++++NGrgEA+3WBAHobIBGN57ew0dacQPKKIHWTCAAAAAAAAAAAAIl+++++++++Eb5+++30+++cJN5+5MVy++++++4eiXSKBBAABNouGL+++FCScP6+++++5JUh+7ZWydTZUQLCAAABa39wmvf2++p+4rmWTMIHEIbdUMBAAAAAAAAA'],
    focus2: ['AKWcdVLNVaRNSUPHLNOOPQPXQTPHUTPPYdfcWUUYdfghZUWYbaTQOONHHNSRIMOMGJNMLKDBFHVSRQPVKXnwohdmeaYXXYXUOLp4+qePONQTVVGCBKOQNLYcOWgxjaTRRRNLJo373qZThkhXVVVSOMRTTTUUUSUSRRQQOPQMGDCBAAAAAAACGHIJJOMNNq4++ticZVLIJgswtzqkhpfXRQNLKPTGCBIVdbceeijcWLLOPNNPONMMLGDBBAAAAKYXTKKKLQTVRIKMMQTVVWTKNOOWu7++++++oUOEBAAIMNMORSSOLLLLLKKFCBBAAAA',
      'ffffgrx1upZQhry1vrpnmjihnnehiikbdeefibXacdeeilqtvw03556oeefffjlmdXluz2//rtnmmmlprttuuuuusqqppljhjlkkktz2w13566///jhgjllkkkkktz245yusqnmlkkmnmlkmnv03xtokilmuz2tnkihghhibXVbegiijjjjpstuvvtrhaegiisy24vqsuuuuuuuuuusrqpppooo///gnruvwxxx13566677zvsrqpppsuwwxxxx135666777zvsrx1356667xrnllkkkkkkkcYV///pw0355zushbov0345zusgZUcg',
      'AV+++XBe++++++FB423y3NE4++QBJUQu++8in++x++++jdagrfOWSXRCDTfJAfmJBbpJED++++4539wKCZ++UKIt+++++lcO7+++7+qCSWt+997eWXRQKDOJCFV5ymTeljDH++80iDDTeREXv50jHFadPw72xmbKKMIIFQTGAAAAAAAAAAAN+++++xJgm++++++++WCh+++3n+WPRy0cQYJED2+xNCJ2+cqyq++ynBMngOXmRSOMJBBBBBAAAS9+hBFLO6++SCNWO29+++mCQQK++++++++2YBGhPCAdnVPiywqVFMOMIHDBAAAAAAA'],
    focus3: ['ALRUVUVZQSSSRSUGHIVbecROMJIJJFUgePVZcqx0laYSRUVURXLKFEKYefXQIJMMLGKQROOQSSTUTPOJHIPTRRRRPSUSJKLQVSTTPNTcggfXQLIajnoiROKIECPXHCNRRROMNOHDCBAAAAAAAHPSNVjpoy3567777peaYXaXZcXLHCBPYeaYWRMVbeXLPSSZeghiaNPYecXVUYfaWSRQPMKFCBBAAAJUdhjkhjkheiaWUUUVWWWVQIEFGKOUWVVVUSSQLIGFECGIVKFDBBAAA',
      'qxtry14vshosuz2/cRXacelllllllprstuuuuuuusrqpppofZinnorqtvw035yujcXmuz2456677xrnrtuz245667zvsrqppaRLIGFEWhosqqoofaXVUTSeljhgg//ffffjlkihkmqpgnruz24yuvogaXVUUTTTTTbhklnruvwrtu//ZSOKHFFIRXacdeeffffffffffffffmrurgZQLILOgrxrokihggfffffffffZWUktz2456620yxrolktz2456620yxxtrhijjjilmcd',
      'B++++v++++OIHv+++++++wlcSGDYWCaoMANNT+++9e4Wi+++rMBDAFg++vZFAGbgQBa9rKXvyu26SDDDc+++gkppV6+lBHR89XliEI295zpdGhalkkeKCWjSBAr3xnjYMLNJIHBAAAAAAAAAAZ++vqqpc+++++++++0++4oTjtUAEBAakssvpFF1++HBMVMv6031NBGy+gMPKm++4nUTRKFCBBBAAAIx++++o++pj++842z6+++0MBAgiMVvtv58smldaPLJGCIOKACBAAAAA'],
    focus4: ['FOSMKXeicfXSGCMRSVVbeapeaYiecSMJLMNNONOJEFFIKKNPPHECLDBAOLKIJMOPQkuvpmty12mYMNSQUXcSSRPQTVZVUp0zumTWYZWLFKFDKOEBPYcSURPOPWZXURYfkjRWpy35kXRFCGDCBAAHQFBRZXSPIEKFCBGMONJHDEl2xZMLLMTWWNJHGMOOMGDBBJPRRIECBBAAAAAANZfikkdYVWWWPTUddZafieijkgedPVdfeaYYMNMXhdZSTZWacXTSQNPNHJPQPOJGDCCHKKFDBBAAAAAAA',
      'qx1vsuwwtnki//rx1upljlpfqxgVObkpw03556620yxusqmjhgggf///fmqsqonmmprttuuuuusrqppffffisy245ysomlkkkkkXPKHGFXhov0//kihnv034nkihkmeZXVUTTTTTSSR//RLIGFRYc//efffghosuv03456yuvvromlmnookihnrtusqqpfaWhosuvwxxwwwpljhggfffffjcXmuzusqmjhgggffffffffffffffajldghikbdeZbdhaVSQhsy14566yurpooooortuvplihgg',
      'F++i++++++JE++++sud+++++++++8xoeQUdVdRbGCUOOOMIMGBAAWyTOs+3fT4+++++vbY4+++2HAb+qjo++qhZo++6XbxyjUGB8++iCAEBBsmWVy7676aRZzwwajXPbfTBH++++sRXUNEAAAACKs++++YDDCCEBAAKpnPbUBG++ZBBKKSpjcMRRRnlVJCCBAHUQFAAAAAAAAAAAi+++++++++++8+++rSh++h+++nknDm+xmXUDBYYKYw0Ta3+1xpt0jTpOBJ5mbTOICAFTQLCAAAAAAAAAA'],
    focus5: ['ALPSUVWUVZRNLRTVWTTNLJNNGOTUVWHCBAEGHILNity122oUKKLLPTUUcfrkdZVQQPNNSSJECKOMGOPSNZfikdaYQMIGHJFJOSUSRRTRONNNPPHEBAAAAAHPTOLOSUVTWVUgfjw029pbWRMLMLLFDJNMLGDBBAAAAAAAWTOKJNXcfghhhhhZMMOqvu6+8jXSPPPPTRSTPNMLFDBBAFIQMLXaaffikhecbdcbaWLGDKTZPJdy8+nTKKKNOOOQRVYWLFDKSLIHGMONMMMMLKKFDBBAAAAAA',
      'jlcoow0muqsuv02456620yusqmjhgg///mqsqonmprttuuusqqpfanv0ywwqppppooZRLIGFEEDDOVZbgnruvtrqsucRLeqx135xspppw03xqmjh//rx1w0351zv034vqppnmlkkkkmnndXluz24vqneZWUTelprstuuuronmmjhgggfffffijkkkkkkkmnnolqscSMIMOgrxxtry14vvwpljhggfffffffffffjhggfikkkkktz24yuz24vqtvwxxxxxtrpofZWUktz24566zvsrgaXl',
      'A4++5++++++++++++jyh3jrSBcgbdeTYMBzrRSt5+++++6JBAEWX+++ycV++51qIjZEOvfBAAghDBcHY++++++++tvHLwQBTy9++++5eITVVPEACBBBBABZ++++l8+8VwvzYFTxoq61aheDHVLFBALUWRCAAAAAAAAAAq8MGF+++++++++9LBb++kZ++pELZPL++yVioaTLGBAAAAJJr976qe8r++qkeetjjaNBAAMu4ZEg+++SBAJIgfYXZWciRCBAGicdlb4zfSQSLJHHBAAAAAAAAA'],
    focus6: ['AFJVfzoePMTWcXVWWRQPXHQTVdYMOMPTVVYaaeghgecZTQONNNPMLTVSJEKNPYdTOLKJMOPbaNGSUVVZVUWYWSdpz2icbWLLNXWRONNSNSSQPNEGIONGMPQIRUZbeghhKDBPafjmeZVKFJMOSXYSOMLHECBAAAAAAAAFMRUTUSQQQQFOSUVWWWHLNXXXWWehheYTUURNMNRZbbVRMIGJNOPRJEQbgjffihfbWLFDBBAAAASbgjbOHJLOUTTTVVUXUSQMLKFDBBIDBLGMUSPOSRJECLMLIGFHIECBBAAAA',
      'jcXcfhhkmcdeeZWluzsok/agrtzkilmnnosuvwxxxxyy145666777wpljhggfffmqsuvrpnqstuusqqnlZSMJGLOQRRacdeihgjlnv030vjcow/sudSMJVZcdhiihggf///fWQNLIGFEESbdeeeilmnrtcRLHFbnv03456677ytqon/tz2w135/olilmnosuvw13566zvolihgjlqsuz245volihggffffffffffffffffffmrurqfUNJMOPhrxry145yurpljh//nruv0345okihgjlmmmnooobTPMKJ',
      'ARlIV++uCNnj+++++TKM2+++++yBJIu++7hnd530wkfXXTTSSRkJErfGAAKMO++++++u2++hFCAQ7+79SGR8kSc2+6p+oOBHL55TINY+++6kXSLLkjIBbuMCn+++++++++4ztry1ypXBCYYMbwjOKHIEAAAAAAAAAAADy++t64s8++++++++++tIK+9+++++xkmc10ZEHGc5yoeZcLDQnflNBAn+++mu+yoXHEBBAAABCF4+++OBAaPY+++++3xwrjVDFEAAAALlxWBLlkOX+wCAAYUIPOKHEBAAAAAAA'],
    ic1: ['FNUcxkYOJJQTVVUTTrv3zZl2qfPONNNONNNQPHEKMUt3rkwztaRMUcfaUQFKNPEIIECBBAAFHWeeedcOPXccccYWVKFDLVdhjklliKFJLMIJKDMNHIHQIECQagcchjhQIXeijgbcfhaIRUWaVTadeaYPJJKKKJUWWLUYZZZRJECBBAAAAA',
      'qpllktrtuvsrqpgaWcfhijjjjjiilmndXTRXacdeefhijjjjklmmkqtv03/nki/ryuokiluzyqmjhgggfffffffffffffffffffff/Znvsuz2/nkilpljhggffffffffffffffffffj/qtvwspljhkmqsponmmprttuuuuusrqpsvwsqga',
      'E8rN++PHF++++++++4kzcCg++dBERSaogbdTFBAJGu+1FDvmR4++68ySYSPKKLTNDAAAAAAK0++pqmjDItwomiUPPCAAPv++++++rDBUVRKILYXHADodCAAp++ek++sCC++++mWo33rUgabp7++74+5bKRdXTPQFDCQNIHGEAAAAAAAAAA'],
    ic2: ['AIHFPUXpy35mcXPLKFKddPUdZYXWVbeaYOPUTJFNLKQTSTRTSRQOJFCEhwpqxwqdYUTTTUVWWWUSRQRPNQVXXVRINQRKHECBAAAAAAEILJICBJNMLGPVXPLJDBQQPVWLMLNSUdbYWWWWVTSVacWZTKJbqxvdPHFETZbbbSJDBBAAA',
      'qxtqhbYWUUTSSSellllprstusqpnlihkmmjihggjory145666zvsuvvwromllkktz24566zvsy2456zvsrbRMIVdeefmqnmluz241z245yt//XPKHGFEESaf//ffffffjlmnokihggffffffffffjcXhmqsqturpgbYWUTS/muz2u',
      'AgmGFEF+++++++hhYC5wPAGe+++gg++++THmOAC+++++pvc2rgaUPBAXxzLXpeNiyfqxr4++++temfsWLr++zlPCRTNJEABAAAAAAADNW++++aeIDC5+++++++4KFsgCSMb+++fURXWUTIGbtpJkVCMr++sMAAIFTPKJIHBAAAAAA'],
    ic3: ['FGHn3+rgbZYdfgbYRIUVu6+rhcYXUKMXcYVVWWdfcaXVTOHECBJUYdfdPRMOPOHPjtlSdePMNSUVQRUVTRQPTTSRRQFBFCBBAAAFFNVbeYRRSRRPTUTQKFDBBNZeaaacagiibNHDMQIPYYafJhsxjghhZPagiihfdZXWVTSJECBBAAAAAA',
      'qtuqnmuz2xtokilmnqsqomlmv0v034vplmnooosuwwxxx135666vpljhggijkklprstuuuusqqppw035yusqmjhggg//aWluz2xtuomjhkmnv03mjihkplihggffffffffffffffffffffff/lprqmjhkpljhggfffffffffffffffffff',
      'Itx++++++++++++2EBT9++++++5+hBN++vu7++9wdZPOLEBBAAl3s++sCSH8+lBD+7OChSBGW++6Ru++kfaZgTOMNHRQDAAAAAAJRR+++tFqqmhifbPTPBAABf+4Wihne++2NDEDRRDU1Zl++++72y++iX+++2xpgVTTOJHDACBAAAAAAA'],
    ic4: ['ADGm36+kWcfbWWWWWTQTaYSPTYZaYXWUUaaZYWUTPMGDKOOHEQZdZTSRkmiRbjdTOMLp4+jVUXcfXQKJJLJMTXVKNQKIGMQPNUVTROMGDDBBAAAAAAAQZgfeaWVbecSNLKQTVVTjquonrusyleaNPSTTTTSTUSJFCBBAALYedPHENZjoeZivhbUQXdZVQPQKHECBAAAAACFHIPSJEOPUbegKDBFHHTTaefcehjklllllfgfdaYXVVUTUWUSJNVbaWYceccdcaaabcbaNHDC',
      'qtuqnmlmmjihanv0vsolilmeVQLIVdhkmqtvwxxx135666vpljhggijkorstuuusqqpnmlmmjihgjlqsponkihggffiklYPKIGUchry1wsqggffmnnehijiilcWacdlpsurqppprstuuuuuuqnlkihggffffffffffffffffffffffWQLIMPQannsuz245wwww035566720yxusqmjhgggf///mqsnkihggffffffffffffffffffffffffffffffffffffffaXVUUTTSSR',
      'Bm+++w+++++g1++++jHZ++SVPc++++zt0vicVQOKLGBAkpGBAu++Yr+++hPBflFEEEH+++++Qn++iFHrYiLJprQBJUWeUfoQF+6sZMFAADBAAAAAAAAHLR+++++++qr++++++3k3y1Xeuzl+pnlCGVPPMLKSRIAAAAAAAU8+mEEDV+++loj++3XQp54oMaQLJBABBAAAAGz+++1CCfMi++++++++ztNw5teu+++++++7e1qiXUURRQLRcMFAIo1bKjxtfnpjbGHJLHFBAAA'],
    ic5: ['AWWpy35xZkmn3+rmkjKDSZbPMRUVSPQXdXRIKORTTZZZXXWSRRPIKOYdfghhhZUQjtwrofQRSFCYdp4+rhbZTRUbeeSNONNNPYaYYVSTWYVVVOKktrurbTLHIECBBAAAAAALRTVUVVSOLUZdcVUROey9+shcZYQNVTRSQQlkSp377kZTQOMLIGFMGDBBAAAAAIWehjkbNOONNSUVWTRRLFHHLNQSSTRIQVGXXRNOSMPQLKFNOQSRTTRLIMPQIECBBAAAAAIXeifafityy1233roqfZVKLRTUPPONRTTRIOQOLLFDGJOQPONIGFCDGNQQICBB',
      'lppgbXVUcfhijjljhg//fffmuz2xtruvw135wqpppsuwwxxx135666vpljhggijkorstuusqq//jjjkklnv03xtokiorpnmmmjhgggffffqx1vspnllkmnnnv03upgacdeeiluz245620tolihgaXcfhisy2451zrmjikmlkkkkkktz2456620yrmjhgggfjlmruvwxxx1356667zvsrtuvvtrbRMIGFEE/bjluz2w030vwxx13nkikpsnkihggffffffffffffffflprstuuuuusqqpppoooofZcdeeffjldYVktz24566yuvvwruvwx/an',
      'Ao+++++gBeST+++++++++5vEG7++bTKo5nIADZx30rfaVXTDdpXCNx++++++++2l880gbECtw5ubMl++++++Wg+++xhy1mmt+8wciQGVomt153xwmVfSPJOKEBABBAAAAAB8+++x58g+2+++oGTmUc++++++++8+zPEWbfrOB180uUVZRNKKIHRPCAAAAAAAAe++++7MBZbPV++++hdnMBwjdgkjknQC372hEIId5rokdEBSEpyuXVZQNILICAAAAAAAAAH+++nS++++0++++Scpx1hCM++yNYieWYTHCWoSIPCAINypXZQLGFBKVRLEAAAA'],
    ic6: ['GHIn37+kWcfdWUVWWWWWUQTVWWWWUWVSNPOOPQWaaaZXXWSONPOMLKFNXcffbYYUSjnovz2kXHCFLRTTRILMGFFMQQPMMONMGIJOXYWXVUPNMGDBBAAAAAAAAAAFJQTTOPZcSMNOUSWYZWUbcXVKXeijklkgdaYWVUTRJECBBAAATbgjkgaYRSSRIOUZUSXZXVTQONOSRUQIEIQSSLIKLXLGDBBAAJVbeUPr35so3upgQWUKOUdhjkjRJEQXXLOPQTSONQPQTVVaaWVUTGCHIECBBAADTtztOSRbgfeUKMJHDRbgfXUVVXZZYVKPIEKUcfecaNUbffsujiVSWbdfTTSOHRYTOMMKJOQSSQSVKMMNOPMGDBB',
      'qtuqnmlmmjihaXluzv03xtvwtz2wjhgkpoooosuwwxxxxy14566677wpljhggffijoqstuusq//cow0vtggffmqx13566zvsrqppsuwwxxusqpppprstuuuuusqqpppoosupsuz2uvdTNNNUZfffffffffffffffffffffffffffffffffffhbXPKHGRXacdikmuz2xtudTMJGQWajooomllktz24uokilmllkkkkihggfffffffffffffffffffqxtz245yusqmjhggg//aWluz2xtuomll/lckqnlmuzuvplihggffffffffffffffffffffffffaXVUTZdeeemnnemrtz24yxxrmjikqtvqpljhkjjps',
      'R3+++y+++++qx+++++++sQTb+++++jThwpVajIkrhgaVVSXHVmXFHHAW+++1iZg5+3nk5++uDYRIq+6tcCFDADbwwnaDQeVOBFEwveSZQMJLJBAAAAAAAAAAAABEU++xDH6++Ubb1+++++++usOB7+++++4ngaXSRKKFBAAAAAAC+4+++kRXX++TBp+8KLvr4xkZLOh++yJBAGhXSMHPULBBBAAAAR+++FF+5uHN++7YFnMAIh++++zDACmsWDFFo6rDSudg++83oQYUPNPaOBBBAAAS6+sS++t++++GCXlNEr+9rFGXUbjdaJFSCDIo+3odZDh34w4rDQMNv827yynRCgwbDEUvrYUXPVSYCGOHJGEAAAA']
  };
  const bg = document.getElementById('bgAudio');
  if (!bg) return;
  const img = new Image();
  img.src = 'assets/newme.png';
  const phone = window.matchMedia('(max-width: 768px)');

  // iPhone/iPad Safari ignores audio.volume, so there the music is faded through a Web Audio gain
  // instead (set up on the first tap, as iOS wants); only if that fails does it pause.
  // Newer iOS reads the set volume back while still ignoring it, so iOS (and iPads that say "Mac") is named outright.
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const canFade = !ios && (() => { const v = bg.volume; bg.volume = 0.31; const ok = Math.abs(bg.volume - 0.31) < 0.01; bg.volume = v; return ok; })();
  let actx = null, gain = null;
  function webGain() {
    if (!gain && !actx) {
      try {
        if (navigator.audioSession) navigator.audioSession.type = 'playback';
        actx = new (window.AudioContext || window.webkitAudioContext)();
        const g = actx.createGain();
        actx.createMediaElementSource(bg).connect(g).connect(actx.destination);
        gain = g;
        // iOS suspends the context in the background; wake it when the page is back
        document.addEventListener('visibilitychange', () => { if (!document.hidden && actx.state !== 'running') actx.resume().catch(() => {}); });
      } catch (e) { gain = null; }
    }
    if (actx && actx.state !== 'running') actx.resume().catch(() => {});
    return gain;
  }
  const level = v => { if (v === undefined) return canFade ? bg.volume : gain.gain.value; if (canFade) bg.volume = v; else gain.gain.value = v; };

  // Portrait area shown in the circle (1024 px source) and the face points (source pixels)
  const X0 = 100, Y0 = 0, OS = 860, SC = 0.343, FPS = 30;
  const MX = 531, MY = 417.7, MC = 7.7, MHW = 118, MB = 0.0258, MWY = 414;
  const FC = [540, 280, 470, 340], YB = [610, 80, 220], MU = [540, 345, 240, 55], CH0 = 492, PX = 520, PY = 1100;
  // Left-lens shadow and sweater folds: [x, y, rx, ry, toward-zip x, y]
  const blob = (X, Y, cx, cy, rx, ry) => Math.exp(-(((X - cx) / rx) ** 2) - (((Y - cy) / ry) ** 2));
  const FOLDS = [[125, 565, 95, 55, 120, 30], [295, 650, 70, 120, 60, 50], [345, 675, 45, 40, 40, 40],
    [830, 650, 170, 60, -140, 25], [765, 635, 40, 25, -60, 20]];
  const B64 = {};
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.split('').forEach((c, n) => { B64[c] = n; });
  function track(t) {
    const N = t[0].length, op = new Float32Array(N), wi = new Float32Array(N), env = new Float32Array(N), shut = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      op[i] = B64[t[0][i]] / 62; env[i] = B64[t[2][i]] / 62;
      const w = B64[t[1][i]];
      if (w === 63) { shut[i] = 1; wi[i] = i ? wi[i - 1] * 0.6 : 0; } else wi[i] = w / 31 - 1;
    }
    const box = (n, i) => { let s = 0; for (let j = i - (n >> 1); j < i - (n >> 1) + n; j++) if (j >= 0 && j < N) s += env[j]; return s / n; };
    const slow = new Float32Array(N), emph = new Float32Array(N);
    for (let i = 0; i < N; i++) { slow[i] = box(12, i); emph[i] = Math.min(1, Math.max(0, (slow[i] - box(45, i)) * 3)); }
    return { N, op, wi, env, shut, slow, emph };
  }
  // Grey source scaled to the canvas, and the per-pixel fields that never change (head vs jacket, hair, ripple phase)
  let G = null;
  function setup(S) {
    if (G && G.S === S) return G;
    const f = S / OS, W = Math.round(1024 * f);
    const c = document.createElement('canvas');
    c.width = c.height = W;
    const cx = c.getContext('2d');
    cx.imageSmoothingQuality = 'high';
    cx.drawImage(img, 0, 0, W, W);
    const d = cx.getImageData(0, 0, W, W).data, src = new Float32Array(W * W);
    for (let i = 0; i < W * W; i++) src[i] = (0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2]) / 255;
    const n = S * S, qx = new Float32Array(S), qy = new Float32Array(S);
    for (let p = 0; p < S; p++) { qx[p] = X0 + (p + 0.5) / f - 0.5; qy[p] = Y0 + (p + 0.5) / f - 0.5; }
    const face = new Float32Array(n), hair = new Float32Array(n), eye = new Float32Array(n), zip = new Float32Array(n),
      fdx = new Float32Array(n), fdy = new Float32Array(n), ra = new Float32Array(n), rb = new Float32Array(n);
    for (let y = 0, k = 0; y < S; y++) for (let x = 0; x < S; x++, k++) {
      const X = qx[x], Y = qy[y];
      const edge = Math.hypot((X - FC[0]) / FC[2], (Y - FC[1]) / FC[3]);
      face[k] = Math.min(1, Math.max(0, (1 - edge) / 0.06 + 0.5));
      const must = Math.sqrt(Math.min(1, Math.max(0, 1 - Math.hypot((X - MU[0]) / MU[2], (Y - MU[1]) / MU[3]))));
      const yb = YB[0] - YB[1] * ((X - MX) / YB[2]) ** 2;
      const chin = Math.min(1, Math.max(0, (Y - CH0) / (30 * SC))) * Math.min(1, Math.max(0, (yb + 20 * SC - Y) / (40 * SC)))
        * Math.min(1, Math.max(0, (500 * SC - Math.abs(X - MX)) / (60 * SC)));
      hair[k] = Math.min(1, must + chin);
      eye[k] = blob(X, Y, 365, 88, 85, 42) * Math.min(1, Math.max(0, (Y - 50) / 22));   // lens frame above stays put
      const jk = 1 - face[k];                                      // zip pull moves most, its teeth a little
      zip[k] = jk * (blob(X, Y, 470, 900, 75, 190) + 0.5 * blob(X, Y, 480, 640, 70, 150));
      let ax = 0, ay = 0;
      for (const [cx, cy, rx, ry, vx, vy] of FOLDS) { const m = blob(X, Y, cx, cy, rx, ry), n_ = Math.hypot(vx, vy); ax += m * vx / n_; ay += m * vy / n_; }
      fdx[k] = jk * ax; fdy[k] = jk * ay;
      const A = (Y / 95 + X / 260) / SC;
      ra[k] = Math.sin(A); rb[k] = Math.cos(A);
    }
    G = { S, f, W, src, qx, qy, face, hair, ra, rb, eye, zip, fdx, fdy, out: null };
    return G;
  }
  const clip = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // One picture at time t (s) of track tr (null = at rest)
  function draw(canvas, tr, t) {
    const ctx = canvas.getContext('2d');
    const S = canvas.width, g = setup(S), { f, W, src, qx, qy, face, hair, ra, rb, eye, zip, fdx, fdy } = g;
    if (!g.out || g.out.width !== S) { g.out = ctx.createImageData(S, S); g.out.data.fill(255); }
    const px = g.out.data;
    const i = tr ? Math.max(0, Math.min(tr.N - 1, Math.floor(t * FPS))) : 0;
    const o = tr ? tr.op[i] : 0, wd = tr ? tr.wi[i] : 0, sh = tr ? tr.shut[i] : 0;
    const env = tr ? tr.env[i] : 0, slow = tr ? tr.slow[i] : 0, emph = tr ? tr.emph[i] : 0;
    const TAU = 2 * Math.PI;
    const ang = (0.8 * Math.sin(TAU * t / 5.3) + 0.35 * Math.sin(TAU * t / 2.3 + 1)) * Math.PI / 180;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const hdx = 4 * SC * Math.sin(TAU * t / 6.1), hdy = SC * (3 * Math.sin(TAU * t / 3.7) + 6 * emph);
    const br = 2.5 * SC * Math.sin(TAU * t / 4.2), ramp = SC * (1 + 2.2 * slow);
    const rc = Math.cos(TAU * t / 2.6), rs = Math.sin(TAU * t / 2.6);
    const ex = 14 * Math.sin(TAU * t / 8.0);                       // eye shadow: slow drift left <-> right
    const zp = 7 * Math.sin(TAU * t / 4.2 + 0.6) + 3 * slow, kf = 0.8 * zp / 7 * 6;   // zip bob, folds follow
    const sc = 1 + 0.09 * wd, wn = Math.min(wd, 0), p = 2.6 + 0.6 * wn, hw = (MHW - 12 * SC) * (1 + 0.1 * wn);
    const O = o * 72 * SC, f1 = 260 * SC, f2 = 420 * SC, ur = 230 * SC, pr = 40 * SC;
    const lk = 0.24 + 0.12 * Math.max(wd, 0), flk = (0.6 + 1.6 * env) * 0.6;
    const fy = new Float32Array(S), fx = new Float32Array(S);
    for (let q = 0; q < S; q++) { fy[q] = Math.sin(qy[q] / (7 * SC) + 9 * t); fx[q] = Math.sin(qx[q] / (9 * SC) + 7 * t); }
    const lim = W - 1.001;
    for (let y = 0, k = 0; y < S; y++) {
      const Y = qy[y];
      for (let x = 0; x < S; x++, k++) {
        const X = qx[x];
        const cx_ = X - PX - hdx, cy_ = Y - PY - hdy;          // head: rigid sway + nod
        const hx = ca * cx_ + sa * cy_ + PX, hy = -sa * cx_ + ca * cy_ + PY;
        const rip = ramp * (ra[k] * rc + rb[k] * rs);            // jacket: 30 % of the head move, breathing, ripple
        const jx = X - 0.3 * (X - hx) - rip, jy = Y - 0.3 * (Y - hy) - br - 0.8 * rip;
        const F = face[k], ux = jx + F * (hx - jx) - eye[k] * ex - kf * fdx[k], uy = jy + F * (hy - jy) - zp * zip[k] - kf * fdy[k];
        const e = 1 - Math.hypot((ux - MX) / (430 * SC), (uy - MWY) / (190 * SC));
        const mw = e > 0 ? Math.pow(e, 0.7) : 0;
        const mx = ux + mw * ((MX + (ux - MX) / sc) - ux);
        const u = mx - MX, ym = MY + MB * u - MC * (u / MHW) ** 2;   // the lip seam
        let oo = 0, j2 = 0;
        if (O > 0) {
          const a = Math.abs(u / hw);
          if (a < 1) oo = O * Math.pow(1 - Math.pow(a, p), 1.3);   // lens-shaped, zero at the lip corners
          j2 = O * Math.exp(-(Math.abs(u / (430 * SC)) ** 3));     // jaw drop, wider than the lips
        }
        const d = uy - ym, r = d - oo;
        const hole = d >= 0 && d < oo && oo > 1.5 * SC;
        let sy = uy;
        if (r >= 0 && j2 > 0) {
          const yb = YB[0] - YB[1] * (u / YB[2]) ** 2;
          let wv = uy < yb ? 1 : uy < yb + f1 ? 0.5 + 0.5 * Math.cos(Math.PI * (uy - yb) / f1) : 0;
          if (uy >= yb) wv = Math.max(wv, 0.22 * clip(1 - (uy - yb) / f2));   // collar nudged by the chin
          sy = uy - (oo + (j2 - oo) * clip(r / (70 * SC))) * wv;
        }
        if (d < 0 && d > -ur) sy = uy + lk * oo * Math.pow(clip(1 + d / ur), 1.5);   // upper lip + mustache lift
        if (sh && Math.abs(d) < pr) sy += 4 * SC * Math.sign(d) * (1 - Math.abs(d) / pr) * mw;   // p/b/m pressed
        let sx = mx;
        const fl = hair[k];
        if (fl > 0) { sx += fl * flk * fy[y]; sy += 0.6 * fl * flk * fx[x]; }   // beard hair flutter
        let v = 0;
        if (!hole) {                                             // the hero's own teeth drop: plain black gap
          let bx = sx * f, by = sy * f;
          bx = bx < 0 ? 0 : bx > lim ? lim : bx; by = by < 0 ? 0 : by > lim ? lim : by;
          const x0 = bx | 0, y0 = by | 0, ax = bx - x0, ay = by - y0, b = y0 * W + x0;
          const t0 = src[b] + (src[b + 1] - src[b]) * ax, t1 = src[b + W] + (src[b + W + 1] - src[b + W]) * ax;
          v = (t0 + (t1 - t0) * ay) * 255;
        }
        const m = 4 * k;
        px[m] = px[m + 1] = px[m + 2] = v;
      }
    }
    ctx.putImageData(g.out, 0, 0);
  }
  // cur = the speaker talking now: { section, box, canvas, voice, env, place(), done() }
  let cur = null, musicWasOn = false, musicVol = 0.4, raf = 0, fadeT = 0, lastT = -1, clk = { a: -1, at: 0 };

  function fadeTo(target, ms) {
    clearInterval(fadeT);
    const from = level(), t0 = performance.now();
    fadeT = setInterval(() => {
      const p = Math.min(1, (performance.now() - t0) / ms);
      level(from + (target - from) * p);
      if (p >= 1) clearInterval(fadeT);
    }, 30);
  }

  function frame() {
    const v = cur.voice, now = performance.now();
    let t = 0;
    if (!v.paused) {
      if (v.currentTime !== clk.a) clk = { a: v.currentTime, at: now };
      t = clk.a + Math.min(0.3, (now - clk.at) / 1000);
    }
    if (Math.abs(t - lastT) >= 1 / FPS || (t === 0 && lastT !== 0)) { lastT = t; draw(cur.canvas, cur.track, t); }
    raf = requestAnimationFrame(frame);
  }
  // Narrator button: paused = taps show no portrait and play no voice
  let narrate = true;
  const narratorBtn = document.getElementById('narratorBtn');
  if (narratorBtn) narratorBtn.addEventListener('click', () => {
    narrate = !narrate;
    narratorBtn.classList.toggle('playing', narrate);
    narratorBtn.setAttribute('aria-pressed', String(narrate));
    if (!narrate) finish(false);
  });

  function start(sp) {
    if (!narrate) return;
    const fromSilence = !cur;
    if (cur) finish(false, true);
    cur = sp;
    sp.voice.currentTime = 0;
    // play() first, straight inside the tap, or iOS refuses it
    sp.voice.play().catch(() => { if (cur === sp) finish(true); });
    if (fromSilence) {
      musicWasOn = !bg.paused;
      if (musicWasOn) {
        if (canFade || webGain()) { musicVol = level(); fadeTo(musicVol * 0.12, 600); }
        else bg.pause();
      }
    }
    if (sp.place) sp.place();
    lastT = 0; clk = { a: -1, at: 0 };
    draw(sp.canvas, null, 0);
    sp.section.classList.add('avatar-on');
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }

  // hidden = page went to the background: main.js has paused the music and resumes it itself
  // switching = another item starts straight away: the music stays down
  function finish(hidden, switching) {
    if (!cur) return;
    const sp = cur;
    cur = null;
    sp.voice.pause();
    cancelAnimationFrame(raf);
    if (sp.done) sp.done();
    sp.section.classList.remove('avatar-on');
    if (switching) return;
    if (musicWasOn) {
      if (canFade || gain) { if (hidden) { clearInterval(fadeT); level(musicVol); } else fadeTo(musicVol, 900); }
      else if (!hidden) bg.play().catch(() => {});
    }
  }

  function speaker(section, box, name) {
    const voice = new Audio(`assets/${name}-voice.mp3`);
    voice.preload = 'none';
    const sp = { section, box, canvas: box.querySelector('canvas'), voice, track: track(TRACKS[name]) };
    voice.addEventListener('ended', () => { if (cur === sp) finish(false); });
    return sp;
  }

  function bind(el, sp) {
    const tap = () => { if (cur === sp) finish(false); else start(sp); };
    el.addEventListener('click', tap);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
  }

  // About: heading or text
  const about = document.getElementById('about');
  const aboutBox = document.getElementById('aboutAvatar');
  if (about && aboutBox) {
    const sp = speaker(about, aboutBox, 'about');
    about.querySelectorAll('.section-label, .about-text').forEach(el => bind(el, sp));
  }

  // Core Capabilities and Areas of Focus: each item reads only its own text. Desktop: portrait left of the list, the
  // item stays open while it talks. Phone: portrait inside the tapped item, above its text (main.js opens/closes items on touch).
  function list(sectionId, boxId, bodySel, itemSel, name) {
    const section = document.getElementById(sectionId);
    const box = document.getElementById(boxId);
    if (!section || !box) return;
    const body = section.querySelector(bodySel);
    section.querySelectorAll(itemSel).forEach((item, n) => {
      if (!TRACKS[name + (n + 1)]) return;
      const sp = speaker(section, box, name + (n + 1));
      let opened = false;
      sp.place = () => {
        if (phone.matches) item.insertBefore(box, item.querySelector('.item-desc'));
        else body.parentNode.insertBefore(box, body);
        opened = !item.classList.contains('expanded');
        if (opened) item.classList.add('expanded');
      };
      sp.done = () => { if (opened) item.classList.remove('expanded'); opened = false; };
      bind(item, sp);
    });
  }
  list('capabilities', 'capAvatar', '.cap-body', '.capability-item', 'cap');
  list('focus', 'focusAvatar', '.focus-body', '.focus-item', 'focus');

  // Incarnations: tapping a card opens it (main.js) and the portrait reads that card's text, right of its name.
  // Runs before main.js's own click (capture), so it knows whether the tap opens or closes the card;
  // closing a card stops it. The card stays open when the reading ends.
  const inc = document.getElementById('incarnations');
  const icBox = document.getElementById('icAvatar');
  if (inc && icBox) {
    inc.querySelectorAll('.incarnation-card').forEach((card, n) => {
      if (!TRACKS['ic' + (n + 1)]) return;
      const sp = speaker(inc, icBox, 'ic' + (n + 1));
      sp.place = () => card.querySelector('.ic-head').appendChild(icBox);
      card.addEventListener('click', e => {
        if (icBox.contains(e.target)) return;   // the portrait's own tap only stops it (below)
        const open = card.classList.contains('ic-active') || card.classList.contains('ic-expanding') || !!inc.querySelector('.ic-dormant');
        if (!open) start(sp);
        else if (cur === sp) finish(false);
      }, true);
    });
  }

  // Tapping the portrait itself stops it
  document.querySelectorAll('.about-avatar').forEach(box => box.addEventListener('click', e => {
    if (!cur || cur.box !== box) return;
    e.stopPropagation();
    finish(false);
  }));

  document.addEventListener('visibilitychange', () => { if (document.hidden) finish(true); });
})();
