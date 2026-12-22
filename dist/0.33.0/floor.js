// Stored names are keys. Derived science ranks and UI labels never enter the effect.
function initialAbility(a){
 const common={进度:Number(a.progress||0),效果:String(a.detail||'').trim()};
 if(a.side==='science'){
   const level=/^Level\s*([0-6])\b/i.exec(a.rank);
   if(!level)throw Error('科学侧等级无效');
   return {体系:'科学侧',等级:Number(level[1]),...common};
 }
 const [层级,...parts]=a.rank.split(/\s*·\s*/);
 return {体系:'魔法侧',路径:a.path,层级,位阶:parts.join(' · '),魔法名:String(a.magicName||'').trim(),...common};
}
function abilityFields(name,value){
 const data={...value};
 if(data.体系==='科学侧' && Number.isInteger(data.等级)){
   const titles=['无能力者','低能力者','异能力者','强能力者','大能力者','超能力者','绝对能力者'];
   data.等级='Level '+data.等级+' · '+titles[data.等级];
 }
 return data;
}

// Read-only historical floors and conservative presentation. No writes to chat, MVU or prompts.
const CARD_VERSION="0.33.0";
const ARC_NAMES={"ACF":"学园都市创立篇","LEM":"幻想御手篇","IDX":"禁书目录篇","BSP":"大蜘蛛篇","SIV":"卫星诱导车篇","ENG":"工科标本篇","POL":"乱杂开放篇","BLD":"吸血杀手篇","SIS":"妹妹篇","REV":"革命未明篇","ANG":"天使坠落篇","AUG":"8月31日篇","HYO":"风斩冰华篇","DAI":"大霸星祭篇","NEC":"死灵术师篇","ART":"学艺都市篇","RIN":"杠林檎篇","MAR":"火星生物篇","LAW":"法之书篇","END":"恩底弥翁篇","TRE":"树状图残骸篇","CRS":"使徒十字篇","QUE":"女王舰队篇","DRM":"天赋梦路篇","SEP":"九三〇篇","BAT":"暗部大战篇","CWD":"C文书篇","WAT":"后方之水入侵篇","GEM":"原石拯救篇","HAL":"不列颠万圣夜篇","ESC":"暗部脱逃篇","WWT":"第三次世界大战篇","NEW":"新入生篇","RAD":"探空仪要塞篇","HAW":"夏威夷篇","BAG":"巴格吉城篇","ICH":"一端览祭篇","OTH":"欧提努斯篇","MEN":"心理掌握篇","HRS":"人力资源篇","RES":"回生者篇","MON":"魔神僧正篇","GER":"圣日耳曼篇","KAM":"上里翔流篇","HOT":"大热浪篇","RET":"上里归来篇","ALE":"亚雷斯塔篇","CRO":"克劳利灾潮篇","ARM":"演算战斗服篇","GOL":"黄金黎明篇","DEM":"大恶魔篇","DIV":"神净篇","MAY":"黑暗的五月篇","ABL":"能力实演篇"};
const EVENT_TITLES={"ACF-621009-A":"学园都市建立","ACF-911231-A":"美国计划失败","ACF-911231-B":"苏联计划失败","SIS-130101-A":"一方通行特别班","SIS-130101-B":"御坂美琴交出DNA图谱","LAW-150101-A":"奥索拉教堂","END-160101-A":"猎户座号事故","END-160101-B":"愿望与奇迹","END-160101-C":"88人的奇迹","END-160101-D":"鸣护艾丽莎获收留","IDX-170101-A":"茵蒂克丝的监护人","TRE-170101-A":"结标淡希的能力测试","DAI-170101-A":"才人工房研究","DAI-170101-B":"Level 5晋升机会","MEN-170101-A":"蜜蚁爱愉逃离","LEM-180101-A":"能力体结晶开发","LEM-180101-B":"木山的学生受害","LEM-180101-C":"木山申请救治遭拒","ANG-180401-A":"土御门进入学园都市","ANG-180401-B":"土御门成为双面间谍","DAI-180401-A":"警策与多莉相识","DAI-180401-B":"警策看取被带走","DAI-180401-C":"食蜂与多莉相识","DAI-180401-D":"多莉死亡","DAI-180401-E":"食蜂得知处决安排","DAI-180401-F":"食蜂晋升Level 5","DAI-180401-G":"食蜂接管才人工房","DAI-180401-H":"食蜂入读常盘台","MAY-180601-A":"黑暗的五月计划失败","MAY-180601-B":"绢旗加入ITEM","IDX-180701-A":"茵蒂克丝失忆与逃亡","MEN-180701-A":"上条与蜜蚁相遇","MEN-180801-A":"上条与食蜂相遇","MEN-180801-B":"蜜蚁的短信未被看到","MEN-180801-C":"蜜蚁爱愉陷入危机","MEN-180801-D":"上条与食蜂成为好友","MEN-180801-E":"蠢动俊三追捕食蜂","MEN-180801-F":"上条为保护食蜂受重伤","MEN-180801-G":"蠢动俊三死亡","MEN-180801-H":"食蜂救活上条","MEN-180801-I":"上条无法形成食蜂的长期记忆","LEM-181001-A":"加入177支部","LEM-181001-B":"177支部办案","SIS-181201-A":"绝对能力进化实验开始","SIS-181201-B":"御坂00001号死亡","LEM-190401-A":"白井入读常盘台","LEM-190401-B":"白井与美琴相识","SIS-190511-A":"御坂9982号诞生","SIS-190511-B":"御坂9982号处理遗体","IDX-190617-A":"上条与美琴相遇","IDX-190617-B":"美琴视上条为对手","LEM-190623-A":"黑子成为美琴的室友","ABL-190701-A":"美琴赴俄罗斯演习","ABL-190705-A":"美琴返回学园都市","BLD-190708-A":"姬神秋沙进入三泽塾","LEM-190711-A":"能力开发课","LEM-190711-B":"常盘台的课堂","LEM-190711-C":"大圄的课堂","IDX-190711-A":"小萌老师的课堂","LEM-190712-A":"各校能力检查","LEM-190712-B":"四人初识与街头救援","LEM-190712-C":"黑子的失落","LEM-190712-D":"佐天找初春求安慰","IDX-190712-A":"土御门想找妹妹","LEM-190713-A":"粗眉毛事件","LEM-190713-B":"第177支部邀约","IDX-190713-A":"游戏厅邀约","LEM-190714-A":"贩卖机前的美琴","LEM-190714-B":"墨水的有效期","IDX-190714-A":"被小狗追的上条","LEM-190715-A":"呱太图案","LEM-190715-B":"试卷变成折扣券","IDX-190715-A":"借作业被撞见","IDX-190715-B":"肩部按摩仪","IDX-190716-A":"吹寄的误会","LEM-190716-A":"六花亭遗落袖章","LEM-190716-B":"美琴代班","LEM-190717-A":"调查方向错位","LEM-190717-B":"帮木山找车","LEM-190717-C":"哔哩哔哩的由来","LEM-190718-A":"支部复查","LEM-190718-B":"佐天谈起传闻","LEM-190718-C":"初春接到警告","LEM-190718-D":"商场救援与结案","LEM-190719-A":"虚空爆破事件后续","LEM-190719-B":"幻想御手调查","LEM-190719-C":"学园都市大停电","LEM-190719-D":"佐天取得幻想御手","IDX-190719-A":"进入学园都市","IDX-190720-A":"阳台相遇","LEM-190720-A":"首批使用者昏迷","LEM-190720-B":"餐厅会面","LEM-190720-C":"佐天的犹豫","IDX-190720-B":"史提尔来袭","IDX-190720-C":"月咏小萌协助治疗","LEM-190721-A":"佐天使用幻想御手","LEM-190721-B":"幻想御手交易","LEM-190722-A":"听觉与通感","LEM-190722-B":"佐天昏迷","LEM-190722-C":"木山身份暴露","LEM-190722-D":"卸载程序交给初春","LEM-190723-A":"路口拦截","LEM-190723-B":"幻想猛兽出现","LEM-190723-C":"全市播放卸载程序","LEM-190723-D":"核心摧毁","LEM-190723-E":"木山被捕","LEM-190723-F":"佐天苏醒","LEM-190723-G":"那由他的质疑","IDX-190724-A":"神裂说明记忆清除","IDX-190724-B":"上条落败昏迷","LEM-190725-A":"婚后转学","LEM-190725-B":"宿舍纪念日","IDX-190725-A":"上条尚未苏醒","LEM-190726-A":"泳池清扫","IDX-190726-A":"伤后休养","IDX-190727-A":"记忆容量的疑点","IDX-190727-B":"返回宿舍","IDX-190728-A":"自动书记启动","LEM-190728-A":"游泳社摄影","IDX-190728-B":"史提尔与神裂转而相助","IDX-190728-C":"树状图设计者坠毁","LEM-190729-A":"与重福分享便当","LEM-190729-B":"特别补习的目的","BSP-190730-A":"婚后遇袭","BSP-190730-B":"追查大蜘蛛","BSP-190730-C":"黑妻揭穿冒名者","BSP-190731-A":"固法的过去","BSP-190731-B":"黑妻的决定","BSP-190731-C":"蛇谷追查黑妻","BSP-190801-A":"固法重戴臂章","BSP-190801-B":"黑妻自首","SIV-190801-A":"诱导车失控","SIV-190801-B":"初春跳伞救援","BSP-190802-A":"美琴带客参观","BSP-190802-B":"甜品与拍卖","BSP-190802-C":"美琴登台","BSP-190802-D":"上条一行到访","ENG-190803-A":"工科标本的来历","ENG-190803-B":"小祈求救","ENG-190803-C":"博士背叛","POL-190804-A":"追查都市传说","POL-190804-B":"罗汉柏园邀约","ENG-190804-A":"公园追踪","ENG-190804-B":"集成都市破碎","POL-190805-B":"跟踪舍监","POL-190805-C":"求婚误会","POL-190805-A":"深夜地震","POL-190806-A":"春上转学","POL-190806-B":"花火大会地震","POL-190806-C":"宿舍里的西瓜","BLD-190806-A":"奥雷欧斯控制三泽塾","POL-190807-A":"自然公园地震","POL-190807-B":"枝先的求救","POL-190807-C":"木山获保释的消息","POL-190807-D":"孩子被带走","BLD-190807-A":"姬神偶遇上条","BLD-190807-B":"三泽塾对决","BLD-190807-C":"姬神恢复与能力封印","POL-190808-A":"木山决定提交资料","POL-190808-B":"第23学区的线索","POL-190808-C":"救出孩子","BLD-190808-B":"收养斯芬克斯","BLD-190808-A":"姬神转学","POL-190809-B":"澡堂招徕顾客","POL-190809-A":"学生苏醒与生日祝福","SIS-190810-A":"现金卡寻宝","SIS-190810-B":"布束称美琴为原型","SIS-190811-A":"樋口制药的记录","SIS-190812-A":"黑子辨认美琴","SIS-190813-A":"克隆人传闻","SIS-190813-B":"那由他挑战美琴","SIS-190814-A":"两道视线的来源","SIS-190815-A":"赠送呱太勋章","SIS-190815-B":"9982号死亡","SIS-190816-A":"布束透露实验进展","SIS-190817-A":"美琴追查研究设施","SIS-190818-A":"研究方委托ITEM","SIS-190819-A":"布束被捕","SIS-190819-B":"美琴独闯设施","SIS-190820-A":"10031号现身","SIS-190820-B":"上条遇见10032号","SIS-190821-A":"美琴发现树状图设计者已毁","SIS-190821-B":"上条获悉实验内容","SIS-190821-C":"茵蒂克丝请教超能力","SIS-190822-A":"铁桥劝阻","SIS-190822-B":"上条击败一方通行","SIS-190822-C":"妹妹们获安置","SIS-190823-A":"美琴承诺承担责任","SIS-190824-A":"没送出的饼干","SIS-190825-A":"火锅学习会","POL-190826-A":"枝先出院安排","REV-190826-A":"有富质疑能力崇拜","ANG-190826-A":"姬神买汉堡","REV-190827-A":"布束试图救人","REV-190827-B":"有富推动计划","REV-190827-C":"邂逅菲布理","ANG-190827-A":"海边旅行","AUG-190827-A":"最后之作留宿","REV-190828-A":"研究展览与发病","ANG-190828-A":"身份错位","AUG-190828-A":"芳川解释身份","REV-190829-A":"假配方","ANG-190829-A":"住宅被毁","AUG-190829-A":"天井的企图","REV-190830-A":"珍妮苏醒","REV-190830-B":"海外调养","ANG-190830-A":"土御门说明原委","AUG-190830-A":"一方通行重伤","AUG-190831-C":"诅咒与暑假作业","AUG-190831-A":"假海原的约定","AUG-190831-B":"项圈式电极","DAI-190901-A":"委员会成立","HYO-190901-A":"姬神到班","HYO-190901-B":"风斩现身与消散","NEC-190901-A":"埃斯特求助","RIN-190902-A":"垣根保护林檎","NEC-190902-A":"埃斯特与最后之作","ART-190902-A":"初探学艺都市","RIN-190903-A":"林檎之死","NEC-190903-A":"10046号被带走","ART-190903-A":"佐天失联","NEC-190904-A":"三方冲突与救回妹妹","ART-190904-A":"索绮特救下佐天","RIN-190905-A":"追查木原相似","DAI-190905-A":"确认宣誓人选","NEC-190905-A":"全餐落网","ART-190905-A":"园区善后与返航","MAR-190906-A":"天文台遇险","LAW-190906-A":"奥索拉求助","MAR-190907-A":"救出茵蒂克丝","LAW-190907-A":"奥索拉独自出走","LAW-190908-A":"奥索拉被交给雅妮丝","LAW-190909-A":"教堂救援","LAW-190910-A":"解读错误与阵营转移","END-190911-A":"美琴结识艾丽莎","END-190911-B":"雷蒂丽的愿望","END-190912-A":"街头相识与选拔安排","TRE-190913-A":"科学结社委托","END-190913-A":"艾丽莎优胜","DAI-190914-A":"婚后放弃派阀","TRE-190914-A":"核心部件被夺","TRE-190914-B":"黑子追击与重伤","TRE-190914-C":"残骸调查与警备行动","TRE-190914-D":"残骸销毁","END-190914-A":"演出通知","TRE-190915-A":"病房夜话","END-190915-A":"黑鸦与清教争夺歌手","TRE-190916-A":"小萌收留结标","END-190916-A":"决定登台","END-190917-A":"宣传演出事故","END-190917-B":"黑鸦带走艾丽莎与婚后报信","END-190917-C":"雷蒂丽暴露意图","END-190918-A":"空间站演唱","END-190918-B":"莎特奥拉复仇","END-190918-C":"空间站疏散","END-190918-D":"和解与合体","END-190918-E":"雷蒂丽被关押","CRS-190919-A":"使徒十字计划告破","DAI-190919-A":"开幕宣誓","DAI-190920-A":"10032号卷入追踪","DAI-190920-B":"佐天调查传闻","CRS-190920-A":"探望姬神","DAI-190921-A":"记忆异常与婚后受伤","DAI-190921-B":"警策的目标","DAI-190922-A":"外装代脑自毁","DAI-190922-B":"木原幻生死亡","DAI-190922-C":"美琴失控与上条、削板合战","DAI-190922-D":"美琴脱离控制与获救","DAI-190922-E":"食蜂与警策相见","DAI-190922-F":"多莉重逢","DAI-190922-G":"液化人影之谜","DAI-190923-A":"面包比赛与阵型溃散","DAI-190924-A":"水灾预防计划","DAI-190925-A":"意大利旅行奖与闭幕","DRM-190926-A":"呱太梦境卡","QUE-190926-A":"异常顺利的手续","DRM-190927-A":"帆风询问体验","DRM-190927-B":"美山验证预知","QUE-190927-A":"冰船出现","DRM-190928-A":"第21学区查证","DRM-190928-B":"鲭鱼之约","QUE-190928-A":"雅妮丝获救","DRM-190929-A":"结标与美山","SEP-190929-A":"一方通行出院","SEP-190929-B":"前方之风施压","SEP-190930-A":"前方之风入城","DRM-190930-A":"预警处置","SEP-190930-B":"人工天使恢复意识","SEP-190930-C":"土御门昏迷","DRM-191001-A":"舞花公园预警","BAT-191001-A":"GROUP成立","SEP-191001-A":"城市恢复秩序","DRM-191002-A":"佩罗获救","BAT-191002-A":"滨面接手余部","DRM-191003-A":"佩罗获收养","BAT-191003-A":"美铃获救与滨面加入","DRM-191004-A":"美琴与绢旗争卡","DRM-191005-A":"芙兰达营救佐天","DRM-191005-B":"弓箭猎虎毁容","BAT-191005-A":"SCHOOL追查佐天","BAT-191006-A":"SCHOOL补员","CWD-191006-A":"赴法调查","CWD-191007-A":"C文书被毁","CWD-191007-B":"阵营对立加深","BAT-191008-A":"中介落网与灭口","CWD-191008-A":"左方之地身亡","BAT-191009-A":"鲭鱼之约的消息","BAT-191009-B":"芙兰达无法回信","BAT-191009-C":"镊子争夺","BAT-191009-D":"ITEM与SCHOOL交战","BAT-191009-E":"芙兰达被俘与泄露情报","BAT-191009-F":"芙兰达死亡","BAT-191009-G":"ITEM决裂与麦野重伤","BAT-191009-H":"垣根落败","DRM-191010-A":"梦境卡调查与噩梦","WAT-191010-A":"后方之水的判断","DRM-191011-A":"操齿凉子的分身","WAT-191011-A":"英国清教调援","DRM-191012-A":"分身出逃","WAT-191012-A":"上条负伤","DRM-191013-A":"分身的选择","WAT-191013-A":"后方之水撤退","GEM-191014-A":"原石研究介入","HAL-191014-A":"教皇受伤","GEM-191015-A":"海外行动","HAL-191015-A":"召回茵蒂克丝","HAL-191016-A":"凯莉莎政变失败","GEM-191016-A":"欧雷尔斯警告","HAL-191016-B":"茵蒂克丝昏迷","ESC-191017-A":"泷壶出院","ESC-191017-B":"追查潮岸","ESC-191018-A":"滨面携泷壶出逃","ESC-191018-B":"爱华斯现身","WWT-191019-A":"全面开战","WWT-191020-A":"魔法知识被提取","WWT-191020-B":"海上补给","WWT-191021-A":"番外个体与黑翼","WWT-191022-A":"边境村落获救","WWT-191023-A":"莎夏逃亡","WWT-191024-A":"伯利恒之星升空","WWT-191025-A":"战争升级","WWT-191025-B":"美琴赴俄","WWT-191026-A":"滨面与麦野和解","WWT-191026-B":"美琴与10032号会合","WWT-191027-A":"三教联合","WWT-191028-A":"上条找到莎夏","WWT-191028-B":"加百列退场","WWT-191029-A":"右方之火败北","WWT-191029-B":"要塞解体","WWT-191030-A":"北冰洋坠落","WWT-191030-B":"白翼觉醒","WWT-191030-C":"终战宣言","NEW-191031-A":"新入生成立","ESC-191031-A":"战后返城","NEW-191031-B":"上条获救","NEW-191101-A":"护送芙蕾梅亚","NEW-191101-B":"祭拜芙兰达","NEW-191102-A":"两路追查","NEW-191103-A":"银色十字带走女孩","NEW-191103-B":"两人联手","NEW-191104-A":"救回芙蕾梅亚","NEW-191105-A":"废弃大楼危机","NEW-191105-B":"上条归来","RAD-191106-A":"宿舍重逢","RAD-191106-B":"魔法侧说明会","RAD-191107-A":"滨面的决定","RAD-191107-B":"麦野提及芙兰达之死","RAD-191107-C":"格雷姆林威胁","RAD-191108-A":"要塞偏航","HAW-191109-A":"夏威夷之行","HAW-191110-A":"总统失联","HAW-191110-B":"珍珠港会合","HAW-191111-A":"灰姑娘被带走","HAW-191111-B":"考艾岛收束","BAG-191112-A":"巴格吉城成为焦点","BAG-191113-A":"加群现身","BAG-191113-B":"供暖停摆","BAG-191114-A":"加群复仇","BAG-191114-B":"城市脱险","ICH-191115-A":"灰姑娘重组","ICH-191115-B":"芙蕾梅亚与芙罗兰","ICH-191115-C":"欧雷尔斯的交易","ICH-191116-A":"替代品救下两人","ICH-191116-B":"假托尔疑云","ICH-191116-C":"垣根再现与独角仙05","ICH-191117-A":"假情报","ICH-191117-B":"托尔告别","OTH-191118-A":"定位船之墓场","OTH-191118-B":"妖精化反转","OTH-191118-C":"世界毁灭","OTH-191119-A":"世界重组","OTH-191119-B":"保护欧提努斯","OTH-191119-C":"丹麦追捕","OTH-191120-A":"雪地告别","OTH-191120-B":"病房重逢","OTH-191121-A":"利普与遗忘的礼物","MEN-191122-A":"黑夜接到电话","OTH-191122-A":"上条出院","HRS-191123-A":"浓淡计算机","HRS-191123-B":"舞夏死讯与追查","HRS-191124-A":"芙蕾梅亚逃离","HRS-191124-B":"英雄聚集与计划失败","RES-191125-B":"清扫活动开幕","RES-191125-A":"瑟廷德丝入城","RES-191126-A":"亡者出现","RES-191126-B":"芙兰达回生者出现","RES-191127-A":"回生者调查","RES-191127-B":"芙兰达回生者与ITEM重逢","RES-191128-A":"网络失稳与都市死神","RES-191129-A":"加群提出第三条路","RES-191129-B":"芙兰达回生者终结","MON-191130-A":"魔神入城","RES-191130-A":"回生者退出视野","MON-191201-A":"魔神再度削弱","GER-191201-A":"类钻封锁","GER-191201-B":"加纳神华与死亡录像","MON-191202-A":"天台来信","KAM-191202-A":"上里入城","KAM-191202-B":"派翠西亚求助","MON-191203-A":"僧正追逐","KAM-191203-A":"放逐魔神","KAM-191204-A":"上条与上里相遇","KAM-191204-B":"姐妹困局","KAM-191205-A":"木原脑干重伤","KAM-191205-B":"派翠西亚获救","KAM-191206-A":"去鸣求助","KAM-191206-B":"木原唯一夺走右手","HOT-191207-A":"元素出现","HOT-191207-B":"高温与缺水","RET-191208-A":"上里被放逐","HOT-191208-A":"水晶塔诱饵","RET-191209-A":"府兰坦白","RET-191210-A":"上里归来","HOT-191210-A":"热浪消退","ALE-191210-A":"府兰与土御门被通缉","ALE-191211-A":"舞夏受咒","ALE-191211-B":"大楼迷途","CRO-191212-A":"亚雷斯塔形态更替","ALE-191212-A":"顶层对峙","ALE-191212-B":"驱动铠失去动力","CRO-191213-A":"科隆尊受困","ARM-191213-A":"书库离线","CRO-191214-A":"全城停摆","CRO-191214-B":"众人离城","ARM-191214-A":"莉莉丝发烧与书库恢复","CRO-191215-A":"接应修女","CRO-191215-B":"登陆与伦敦结界","CRO-191216-A":"魔神软禁","CRO-191216-B":"伦敦塔脱身","CRO-191216-C":"与545缔约","CRO-191217-A":"寻找出路","CRO-191217-B":"奥索拉打碎灵装","CRO-191217-C":"巴厘岛启程准备","CRO-191217-D":"骑士派情报","GOL-191218-A":"黄金黎明再现","GOL-191218-B":"福春报恩","DEM-191219-A":"身世真相","GOL-191219-A":"科隆尊重创上条","DEM-191219-B":"莉莉丝的奇迹","DEM-191219-C":"福春失去人形","DEM-191220-A":"爱尔兰海仪式","DEM-191220-B":"拒绝牺牲莉莉丝","DEM-191221-A":"福春复活","DEM-191221-B":"人造之树与仪式中断","DIV-191221-A":"上条失踪","DEM-191221-C":"理事长权限移交","DIV-191222-A":"龙形上条与冒名者","DIV-191222-B":"美琴唤醒食蜂","DIV-191223-A":"温莎城堡决战","DIV-191223-B":"幻想杀手归位","DIV-191223-C":"战后归途"};
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export function validSnapshot(s){return object(s)&&object(s.人物)&&object(s.主角)&&object(s.时空)&&/^\d{4}-\d{2}-\d{2}$/.test(s.时空.日期)&&/^\d{2}:\d{2}$/.test(s.时空.时间)&&object(s.篇章管理)&&object(s.篇章管理.篇章);}
export function floorIdentity(c,id){const m=c?.chat?.[id];if(!Number.isSafeInteger(id)||id<0||!m||m.is_user||m.is_system)return null;return JSON.stringify([c.characterId,c.getCurrentChatId?.()??c.chatId,id,m.swipe_id??0,m.mes??'']);}
export function readFloor(c,id,read){const stamp=floorIdentity(c,id);if(!stamp)return null;try{const s=read(id)?.stat_data;return validSnapshot(s)?{stamp,s:JSON.parse(JSON.stringify(s))}:null;}catch(_){return null;}}
// Only explicit, independently recognized labels; never guess the speaker from narration.
export function dialogueLabel(text,names){
 const m=String(text??'').trim().match(/^([^：:\n]{1,40})[：:]\s*([「『“"])[\s\S]+?[」』”"]\s*$/u);
 if(!m||!({'「':'」','『':'』','“':'”','\"':'\"'}[m[2]]===m[0].at(-1)))return null;const name=m[1].trim().replace(/^【(.+)】$/u,'$1');return names.has(name)?name:null;
}
// Explicit bracketed labels are the opt-in dialogue protocol; older plain labels still require a known name.
export function speakerLabel(text,names=new Set()){
 const value=String(text??'').trim(),m=value.match(/^【([^【】：:\n<>]{1,40})】[：:]\s*([「『“"])[\s\S]+?[」』”"]$/u);
 if(!m)return dialogueLabel(value,names);
 const name=m[1].trim();
 if(!name||!({'「':'」','『':'』','“':'”','"':'"'}[m[2]]===value.at(-1))||/^(旁白|系统|未知|未知说话人|能力|术式|主角|玩家)$/u.test(name))return null;
 return name;
}
// The source label is a transport marker, never part of the styled dialogue.
export function dialogueParts(text,names=new Set()){
 const raw=String(text??''),name=speakerLabel(raw,names);if(!name)return null;
 const trimmed=raw.trim(),offset=raw.indexOf(trimmed),prefix=trimmed.match(/^(?:【[^【】：:\n<>]{1,40}】|[^：:\n]{1,40})[：:]\s*([「『“"])/u);
 if(!prefix)return null;const start=offset+prefix[0].length,end=offset+trimmed.length-1;
 if(start>=end)return null;return {name,start,end};
}
export function renderDialogueParagraph(p,parts,chip,isPlayer){
 const doc=p.ownerDocument,walker=doc.createTreeWalker(p,4);let offset=0,n,start=null,end=null;
 while((n=walker.nextNode())){const next=offset+n.length;if(!start&&parts.start>=offset&&parts.start<=next)start=[n,parts.start-offset];if(!end&&parts.end>=offset&&parts.end<=next)end=[n,parts.end-offset];offset=next;}
 if(!start||!end)return null;
 const range=doc.createRange();range.setStart(...start);range.setEnd(...end);
 const title=doc.createElement('span'),body=doc.createElement('span');title.className='mojin-dialogue-name';title.textContent=parts.name;body.className='mojin-dialogue-body';body.append(range.cloneContents());
 const original=Array.from(p.childNodes);p.dataset.mojinDialogue=isPlayer?'player':'npc';p.replaceChildren(chip,title,body);return {p,original,view:[chip,title,body]};
}
export function dialogueIntact(record){return record.p.childNodes.length===record.view.length&&record.view.every((n,i)=>record.p.childNodes[i]===n);}
export function restoreDialogueParagraph(record){const {p,original,view}=record;if(dialogueIntact(record))p.replaceChildren(...original);else for(const n of view)if(n.parentNode===p)n.remove();p.removeAttribute('data-mojin-dialogue');}
export function abilityLabel(text,abilities){const m=String(text??'').trim().match(/^【(?:能力|术式)[：:]\s*([^】\n]{1,80})】$/u);return m&&Object.hasOwn(abilities,m[1].trim())?m[1].trim():null;}
// Resolve only exact, stored ability names from the current historical floor. No inference.
// Stored names can themselves contain a vertical bar. Never pick a person by guesswork.
export function abilityReference(text,data){
  const m=String(text??'').trim().match(/^【(能力|术式)[：:]\s*([^【】\n<>]{1,120})】$/u);
  if(!m||!data?.主角)return null;
  const raw=m[2].trim(),hero=data.主角,people=data.人物||{},found=[];
  function match(owner,person,name){
    if(!name||!person?.能力||!Object.hasOwn(person.能力,name))return;
    const value=person.能力[name];
    if(object(value)&&(m[1]==='术式')===(value.体系==='魔法侧'))found.push({name,owner,value});
  }
  match(hero.姓名,hero,raw);
  for(const bar of raw.matchAll(/[｜|]/gu)){
    const owner=raw.slice(0,bar.index).trim(),name=raw.slice(bar.index+1).trim();
    if(owner===hero.姓名)match(owner,hero,name);
    else if(Object.hasOwn(people,owner))match(owner,people[owner],name);
  }
  return found.length===1?found[0]:null;
}
export function proseOptions(record){const r=record?.ready===true?record:{};return {dialogue:r.speakerAvatars===true,ability:r.abilityBeautify===true,layout:typeof r.readingLayout==='boolean'?r.readingLayout:null,variables:typeof r.variableRecord==='boolean'?r.variableRecord:null};}
export function updateBlockState(raw){const text=String(raw??'');const start=/<UpdateVariable(?:\s[^<>]*)?>/gi,end=/<\/UpdateVariable\s*>/gi;const a=[...text.matchAll(start)],b=[...text.matchAll(end)];if(!a.length)return null;const last=a.at(-1);const close=b.find(x=>x.index>last.index);return {count:a.length,complete:!!close,body:close?text.slice(last.index+last[0].length,close.index):''};}
export function createFloor(W,read,listen,readChat=()=>null){const D=W.document;let dead=false,timer=null,recheck=null,observer=null,chat=null,dialog=null,opened=null,linked=null,mode='original';const stops=[],mounted=new Map(),decorations=new Map();const ctx=()=>W.SillyTavern?.getContext?.()??{};
 try{const saved=W.localStorage.getItem('mojin:reading-mode');if(['original','novel','immersive'].includes(saved))mode=saved;}catch(_){}
 const options=()=>{try{return proseOptions({...readChat()?.['MoJin建档'],...W.__MOJIN_STATUS_OWNER__?.readingOptions?.()})}catch(_){return proseOptions(null)}};let modeScope=null,manualMode=null;const scope=c=>JSON.stringify([c.characterId,c.getCurrentChatId?.()??c.chatId??'']);const currentMode=()=>{const key=scope(ctx()),layout=options().layout;if(key!==modeScope){modeScope=key;manualMode=null;}return W.__MOJIN_STATUS_OWNER__?.readingOptions?.()?.reading??manualMode??(layout===null?mode:layout?'novel':'original')};
 const active=c=>{const card=c.characters?.[c.characterId],versions=[card?.data?.character_version,card?.character_version].filter(v=>typeof v==='string'&&v.trim()).map(v=>v.trim());return c.characterId!=null&&!c.groupId&&String(c.chat?.[0]?.mes??'').includes('<MJU建档>')&&versions.length>0&&versions.every(v=>v===CARD_VERSION);};
 const node=(tag,text,cls)=>{const e=D.createElement(tag);if(text!=null)e.textContent=String(text);if(cls)e.className=cls;return e;};
 const button=(text,fn)=>{const b=node('button',text);b.type='button';b.addEventListener('click',fn);return b;};
 const css=node('style');css.textContent=`
.mojin-floor-skills{--mj-skill-accent:#659ec0}.mojin-floor-skills[data-mojin-floor-theme=tokiwadai]{--mj-skill-accent:#cd7d9b}.mojin-floor-skills[data-mojin-floor-theme=arcana]{--mj-skill-accent:#b99a56}.mojin-floor-skills[data-mojin-floor-theme=dark]{--mj-skill-accent:#a0a8c6}.mojin-floor-skills .mes_text p[data-mojin-ability]{margin:.85em 0 0;padding:10px 12px 8px;border:1px solid color-mix(in srgb,var(--mj-skill-accent) 40%,transparent);border-inline-start:3px solid var(--mj-skill-accent);border-radius:10px 10px 0 0;background:linear-gradient(110deg,color-mix(in srgb,var(--mj-skill-accent) 15%,transparent),transparent);font-weight:650;overflow-wrap:anywhere}.mojin-floor-skills .mojin-floor-skill{box-sizing:border-box;margin:0 0 .9em;padding:0 12px 8px;border:1px solid color-mix(in srgb,var(--mj-skill-accent) 40%,transparent);border-top:0;border-inline-start:3px solid var(--mj-skill-accent);border-radius:0 0 10px 10px;background:color-mix(in srgb,var(--mj-skill-accent) 5%,transparent);overflow-wrap:anywhere}.mojin-floor-skill summary{cursor:pointer;font-size:.85em;opacity:.85;padding:5px 0;min-height:28px}.mojin-floor-skill dl{display:grid;grid-template-columns:minmax(60px,25%) minmax(0,1fr);gap:5px 10px;margin:4px 0;font-size:.85em}.mojin-floor-skill dt{opacity:.72}.mojin-floor-skill dd{margin:0;white-space:pre-wrap}.mojin-floor-skills p[data-mojin-ability=magic],.mojin-floor-skills .mojin-floor-skill[data-kind=magic]{--mj-skill-accent:#bd9b61}.mojin-floor-skills p[data-mojin-ability=other],.mojin-floor-skills .mojin-floor-skill[data-kind=other]{--mj-skill-accent:#a0a8c6}.mojin-floor-avatars.mojin-floor-immersive .mes_text p[data-mojin-dialogue]{display:flow-root;border-radius:0 8px 8px 0;padding:6px 8px}.mojin-floor-skill summary:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.mojin-floor-avatars{--mojin-speaker-accent:#659ec0;--mojin-speaker-tint:#659ec012}.mojin-floor-avatars[data-mojin-floor-theme=tokiwadai]{--mojin-speaker-accent:#cd7d9b;--mojin-speaker-tint:#cd7d9b15}.mojin-floor-avatars[data-mojin-floor-theme=arcana]{--mojin-speaker-accent:#b99a56;--mojin-speaker-tint:#b99a5615}.mojin-floor-avatars[data-mojin-floor-theme=dark]{--mojin-speaker-accent:#a0a8c6;--mojin-speaker-tint:#a0a8c615}.mojin-floor-avatars p[data-mojin-dialogue]{display:flow-root;min-height:42px;box-sizing:border-box;overflow-wrap:anywhere;padding:6px 8px;border-inline-start:2px solid var(--mojin-speaker-accent);background:linear-gradient(90deg,var(--mojin-speaker-tint),transparent 85%);border-radius:0 8px 8px 0}.mojin-floor-avatars .mojin-floor-speaker{float:inline-start;margin:0 10px 3px 0;opacity:1}.mojin-floor-avatars .mojin-floor-avatar{width:clamp(34px,5vw,44px);height:clamp(34px,5vw,44px);border-radius:7px;border-color:var(--mojin-speaker-accent);background:var(--mojin-speaker-tint);font-size:17px}.mojin-floor-avatars .mojin-floor-avatar img{object-fit:cover}
.mojin-floor-tools{--obs-accent:#6eadd6;display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:12px 0 5px;padding:9px 10px;border:1px solid color-mix(in srgb,currentColor 18%,transparent);border-inline-start:3px solid var(--obs-accent);border-radius:3px;background:color-mix(in srgb,var(--obs-accent) 5%,transparent);font-size:.8em}.mojin-floor-tools::before{content:'MJU / OBS '+attr(data-observation);flex:1 0 100%;font:600 10px/1.3 monospace;letter-spacing:.09em;color:var(--obs-accent)}.mojin-floor-tools[data-observation-theme=tokiwadai]{--obs-accent:#cd7d9b}.mojin-floor-tools[data-observation-theme=arcana]{--obs-accent:#b99a56}.mojin-floor-tools[data-observation-theme=dark]{--obs-accent:#a0a8c6}.mojin-floor-tools button,.mojin-floor-dialog button{font:inherit;color:inherit;background:transparent;border:1px solid color-mix(in srgb,currentColor 35%,transparent);border-radius:6px;padding:5px 9px;cursor:pointer}.mojin-floor-novel .mes_text{line-height:1.9;letter-spacing:.025em}.mojin-floor-novel .mes_text p{margin-block:.8em}.mojin-floor-dialog{box-sizing:border-box;width:min(620px,94vw);max-height:86vh;max-height:86dvh;overflow:auto;background:var(--SmartThemeBlurTintColor,#152235);color:var(--SmartThemeBodyColor,#e5f4ff);border:1px solid #71849b;border-radius:12px;padding:16px;font:14px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}.mojin-floor-dialog::backdrop{background:#0009}.mojin-floor-dialog header{display:flex;justify-content:space-between;gap:8px;align-items:center;position:sticky;top:-16px;background:inherit;z-index:1;padding:8px 0}.mojin-floor-dialog h2{font-size:18px;margin:0}.mojin-floor-dialog h3{font-size:14px;margin:12px 0 4px}.mojin-floor-dialog details{margin:6px 0;padding:6px 8px;border:1px solid #71849b55;border-radius:6px}.mojin-floor-dialog summary{cursor:pointer}.mojin-floor-dialog dl{display:grid;grid-template-columns:minmax(65px,1fr) minmax(0,3fr);gap:4px 10px;margin:8px 0}.mojin-floor-dialog dd{margin:0;white-space:pre-wrap}.mojin-floor-dialog dt{opacity:.75}.mojin-floor-dialog .mojin-snapshot-note{opacity:.8;font-size:12px}.mojin-floor-immersive .mes_text{line-height:1.85;letter-spacing:.02em}.mojin-floor-immersive .mes_text p{margin-block:.7em}.mojin-floor-immersive{--mojin-floor-accent:#4d9de0;--mojin-floor-tint:#4d9de014}.mojin-floor-immersive[data-mojin-floor-theme="tokiwadai"]{--mojin-floor-accent:#cd7d9b;--mojin-floor-tint:#cd7d9b18}.mojin-floor-immersive[data-mojin-floor-theme="arcana"]{--mojin-floor-accent:#b99a56;--mojin-floor-tint:#b99a5618}.mojin-floor-immersive[data-mojin-floor-theme="dark"]{--mojin-floor-accent:#a0a8c6;--mojin-floor-tint:#a0a8c619}.mojin-floor-immersive p[data-mojin-dialogue]{box-sizing:border-box;display:block;padding:4px 8px 4px 13px;border-inline-start:2px solid var(--mojin-floor-accent);background:linear-gradient(90deg,var(--mojin-floor-tint),transparent 75%);border-radius:0;overflow-wrap:anywhere}.mojin-floor-speaker{display:inline-flex;align-items:center;vertical-align:middle;margin-inline-end:8px;color:inherit;font-size:.77em;line-height:1.3;opacity:.9;user-select:none}.mojin-floor-avatar::before{content:attr(data-initial)}.mojin-floor-avatar{display:grid;place-items:center;width:29px;height:29px;flex:none;border-radius:4px;overflow:hidden;background:var(--mojin-floor-tint);border:1px solid var(--mojin-floor-accent);position:relative}.mojin-floor-avatar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.mojin-floor-extra{flex:1 0 100%;min-width:0}.mojin-floor-extra details{border:1px solid color-mix(in srgb,currentColor 18%,transparent);padding:5px 8px;border-radius:6px;margin-top:4px;overflow-wrap:anywhere}.mojin-floor-extra summary{cursor:pointer}.mojin-floor-extra pre{white-space:pre-wrap;max-height:180px;overflow:auto;font-size:12px;margin:6px 0}.mojin-floor-extra p{margin:4px 0;white-space:pre-wrap}.mojin-floor-tools select{font:inherit;max-width:100%;color:inherit;background:var(--SmartThemeBlurTintColor,#253040);border:1px solid color-mix(in srgb,currentColor 35%,transparent);border-radius:6px;padding:5px}
dialog.mojin-floor-dialog{width:min(570px,94vw);max-width:94vw;max-height:88dvh;box-sizing:border-box;padding:0 0 15px;margin:auto;overflow:auto;background:#f3f7fa;color:#14344c;border:1px solid #cedee8;border-radius:20px;box-shadow:0 24px 80px #091d3e55;font:14px/1.6 system-ui;overflow-wrap:anywhere;text-align:left;color-scheme:light}
.mojin-floor-dialog::backdrop{background:#081e34a8;backdrop-filter:blur(5px)}
.mojin-floor-dialog *{box-sizing:border-box}
.mojin-floor-dialog header{top:0;padding:16px 19px;position:sticky;display:flex;align-items:center;justify-content:space-between;gap:9px;background:linear-gradient(115deg,#142f50,#185d70);color:white;z-index:2}
.mojin-floor-dialog header small{font:700 10px/1.5 system-ui;color:#a7e7da;letter-spacing:2px}
.mojin-floor-dialog header h2{margin:3px 0 0;font:700 20px/1.45 system-ui;color:#fff}
.mojin-floor-dialog button{background:#ffffff18;color:#fff;border:1px solid #ffffff59;border-radius:10px;padding:8px 12px;min-height:40px;font:600 13px/1.4 system-ui;cursor:pointer}
.mojin-floor-dialog button:hover{filter:brightness(.93)}
.mojin-floor-dialog :is(button,summary):focus-visible{outline:3px solid #d6882a;outline-offset:2px}
.mojin-floor-dialog .mj-time{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:9px;padding:13px 17px;background:#e3eff5;margin:0 0 13px}
.mojin-floor-dialog .mj-time div{flex:1 1 135px}
.mojin-floor-dialog .mj-time b{font:700 15px/1.5 system-ui;color:#153c54;font-variant-numeric:tabular-nums}
.mojin-floor-dialog .mj-time small{display:block;font-size:12px;color:#456078}
.mojin-floor-dialog .mj-time button{background:white;color:#155472;border-color:#c1d7e2}
.mojin-floor-dialog details{margin:8px 15px;padding:0;border-radius:13px;border:1px solid #d9e5ee;background:white;overflow:hidden;box-shadow:0 2px 4px #1e456006}
.mojin-floor-dialog summary{cursor:pointer;padding:12px 14px;font:600 14px/1.5 system-ui;display:flex;align-items:center;gap:8px;list-style:none;color:#173d58}
.mojin-floor-dialog summary::-webkit-details-marker{display:none}
.mojin-floor-dialog summary:before{content:'';width:4px;height:15px;background:#419a98;border-radius:2px;flex-shrink:0}
.mojin-floor-dialog summary:after{content:'＋';margin-left:auto;font-size:16px;color:#4b7188}
.mojin-floor-dialog details[open]>summary:after{content:'−'}
.mojin-floor-dialog details[open]>summary{border-bottom:1px solid #e3edf3}
.mojin-floor-dialog details details{margin:8px 10px;box-shadow:none;background:#f5f9fc}
.mojin-floor-dialog details details summary:before{display:none}
.mojin-floor-dialog h3{color:#446680;font-size:12px;margin:10px 14px}
.mojin-floor-dialog dl{display:grid;grid-template-columns:minmax(58px,25%) minmax(0,1fr);gap:9px 10px;padding:12px 14px;margin:0;font-size:13px}
.mojin-floor-dialog dd{margin:0;white-space:pre-wrap;min-width:0;color:#17374d}
.mojin-floor-dialog dt{color:#537185}
.mojin-floor-dialog dd dl{padding:0;display:block}
.mojin-floor-dialog dd dt{font-weight:600;color:#176e70}
.mojin-floor-dialog dd dd+dt{margin-top:6px}
.mojin-floor-dialog .mj-empty{color:#657f90;font-size:12px;padding:9px 14px;margin:0}
.mojin-floor-tools button.mj-snap{border:1px solid color-mix(in srgb,var(--obs-accent) 55%,transparent);background:color-mix(in srgb,var(--obs-accent) 12%,transparent);border-radius:10px;min-height:36px;padding:6px 11px}
@media(max-width:380px){.mojin-floor-dialog details{margin-inline:10px}.mojin-floor-dialog header{padding:12px}.mojin-floor-dialog header h2{font-size:17px}.mojin-floor-dialog .mj-time{padding:10px}.mojin-floor-dialog button{padding:7px 9px}}

.mojin-floor-tools{padding:8px 0 0;border:0;border-top:1px solid color-mix(in srgb,currentColor 15%,transparent);background:none;border-radius:0;gap:6px 8px;align-items:center;font:13px/1.5 system-ui}
.mojin-floor-tools:before{content:'#' attr(data-observation);flex:1 0 auto;color:currentColor;opacity:.68;letter-spacing:.06em;font:600 12px/1.4 system-ui;font-variant-numeric:tabular-nums}
.mojin-floor-tools select,.mojin-floor-tools button.mj-snap{font:500 13px/1.4 system-ui;min-height:36px;margin:0;border:1px solid color-mix(in srgb,currentColor 18%,transparent);background-color:color-mix(in srgb,currentColor 4%,transparent);border-radius:10px;color:inherit;cursor:pointer;padding:7px 11px;box-sizing:border-box}
.mojin-floor-tools select{appearance:none;padding-right:30px;background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);background-position:right 15px center,right 10px center;background-size:5px 5px;background-repeat:no-repeat;background-color:color-mix(in srgb,var(--obs-accent) 14%,transparent)}
.mojin-floor-tools select option{background:Canvas;color:CanvasText}
.mojin-floor-tools :is(button,select):hover{border-color:var(--obs-accent)}
.mojin-floor-tools button:disabled{opacity:.45;cursor:default}
.mojin-floor-extra:empty{display:none}
.mojin-floor-extra dl{display:grid;grid-template-columns:4em minmax(0,1fr);gap:6px;margin:8px}.mojin-floor-extra dd{margin:0;white-space:pre-wrap}.mojin-floor-extra dt{opacity:.7}

/* MJU dialogue · speaker header + independent speech bubble */
.mojin-floor-avatars{--mj-dialogue-face:clamp(40px,6vw,52px);--mj-dialogue-gap:12px;--mj-dialogue-inset:calc(var(--mj-dialogue-face) + var(--mj-dialogue-gap));--mj-dialogue-limit:78%}
.mojin-floor-avatars .mes_text p[data-mojin-dialogue],.mojin-floor-avatars.mojin-floor-immersive .mes_text p[data-mojin-dialogue]{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:5px;box-sizing:border-box;min-height:var(--mj-dialogue-face);margin:1.3em auto 1.3em var(--mj-dialogue-inset);max-width:min(var(--mj-dialogue-limit),calc(100% - var(--mj-dialogue-inset)));width:fit-content;padding:0;border:0;border-radius:0;background:none;box-shadow:none;text-align:left;line-height:1.7;overflow-wrap:anywhere;word-break:normal}
.mojin-floor-avatars .mes_text p[data-mojin-dialogue=player],.mojin-floor-avatars.mojin-floor-immersive .mes_text p[data-mojin-dialogue=player]{margin:1.3em var(--mj-dialogue-inset) 1.3em auto;align-items:flex-end}
.mojin-floor-avatars .mes_text p[data-mojin-dialogue]>.mojin-floor-speaker{position:absolute;top:0;left:calc(-1 * var(--mj-dialogue-inset));float:none;margin:0;display:flex;align-items:center}
.mojin-floor-avatars .mes_text p[data-mojin-dialogue=player]>.mojin-floor-speaker{left:auto;right:calc(-1 * var(--mj-dialogue-inset))}
.mojin-floor-avatars .mes_text .mojin-floor-avatar{box-sizing:border-box;width:var(--mj-dialogue-face);height:var(--mj-dialogue-face);border-radius:13px;border:1px solid color-mix(in srgb,var(--mojin-speaker-accent) 55%,transparent);background:color-mix(in srgb,var(--mojin-speaker-accent) 12%,Canvas);color:var(--mojin-speaker-accent);box-shadow:0 3px 9px #0002;font-weight:700;font-size:18px}
.mojin-floor-avatars .mes_text p[data-mojin-dialogue=player] .mojin-floor-avatar{box-shadow:0 0 0 2px color-mix(in srgb,var(--mojin-speaker-accent) 18%,transparent),0 2px 8px #0002}
.mojin-floor-avatars .mes_text .mojin-dialogue-name{display:block;max-width:100%;font-size:.82em;font-weight:700;letter-spacing:.055em;line-height:1.35;color:color-mix(in srgb,var(--mojin-speaker-accent) 80%,currentColor);padding:1px 3px 0;overflow-wrap:anywhere}
.mojin-floor-avatars .mes_text .mojin-dialogue-body{display:block;box-sizing:border-box;max-width:100%;min-width:0;padding:9px 15px 10px;border:1px solid color-mix(in srgb,var(--mojin-speaker-accent) 25%,transparent);border-radius:3px 15px 15px 15px;background:linear-gradient(125deg,color-mix(in srgb,var(--mojin-speaker-accent) 11%,transparent),color-mix(in srgb,currentColor 3%,transparent));box-shadow:0 3px 10px #0000000b;font-size:1em;font-weight:400;letter-spacing:normal;line-height:1.78;text-align:left;white-space:normal;overflow-wrap:anywhere}
.mojin-floor-avatars .mes_text p[data-mojin-dialogue=player]>.mojin-dialogue-body{border-radius:15px 3px 15px 15px;border-color:color-mix(in srgb,var(--mojin-speaker-accent) 42%,transparent);background:linear-gradient(235deg,color-mix(in srgb,var(--mojin-speaker-accent) 21%,transparent),color-mix(in srgb,var(--mojin-speaker-accent) 7%,transparent))}
@media(max-width:480px){.mojin-floor-avatars{--mj-dialogue-face:36px;--mj-dialogue-gap:8px;--mj-dialogue-limit:84%}.mojin-floor-avatars .mes_text .mojin-dialogue-body{padding:8px 11px;border-radius:3px 12px 12px 12px}.mojin-floor-avatars .mes_text p[data-mojin-dialogue=player]>.mojin-dialogue-body{border-radius:12px 3px 12px 12px}.mojin-floor-avatars .mes_text .mojin-floor-avatar{border-radius:10px}}
`;D.head.append(css);
 function close(){dialog?.remove();dialog=null;opened=null;}
 function exitHistory(){if(!linked)return;linked=null;W.dispatchEvent(new W.Event('mojin-floor-history-change'));}
 function currentHistory(){if(!linked)return null;const c=ctx();if(!active(c))return null;const now=readFloor(c,linked.id,read);return now&&now.stamp===linked.stamp&&JSON.stringify(now.s)===linked.signature?{id:linked.id,stamp:linked.stamp,s:now.s}:null;}
 function toStatus(id){const c=ctx(),snap=readFloor(c,id,read);if(!active(c)||!snap||!W.__MOJIN_STATUS_OWNER__?.showHistory)return;linked={id,stamp:snap.stamp,signature:JSON.stringify(snap.s)};close();let shown=false;try{shown=W.__MOJIN_STATUS_OWNER__.showHistory();}catch(_){}if(!shown){exitHistory();open(id);}}

 function fields(parent,obj){
  const dl=node('dl');
  for(const [k,v] of Object.entries(obj??{})){
    if(v==null||v===''||k==='$internal'||(typeof v==='object'&&!Object.keys(v).length))continue;
    const dd=node('dd');
    if(k==='能力' && typeof v==='object')fields(dd,Object.fromEntries(Object.entries(v).map(([name,data])=>[name,abilityFields(name,data)])));
    else if(Array.isArray(v))for(const item of v){if(typeof item==='object')fields(dd,item);else dd.append(node('div','· '+item));}
    else if(typeof v==='object')fields(dd,v);
    else dd.textContent=typeof v==='boolean'?(v?'是':'否'):String(v);
    dl.append(node('dt',k),dd);
  }
  if(dl.children.length)parent.append(dl);
 }
 function section(parent,title,obj){const d=node('details'),summary=node('summary',title);d.append(summary);fields(d,obj);parent.append(d);return d;}
 function open(id){const c=ctx();if(!active(c))return;const snap=readFloor(c,id,read);if(!snap){W.toastr?.warning?.('该楼层没有可读取的独立快照');return;}close();exitHistory();const {s,stamp}=snap;const box=node('dialog',null,'mojin-floor-dialog');dialog=box;opened={id,stamp,signature:JSON.stringify(s)};const head=node('header'),title=node('div');
 title.append(node('small','MJU   /   ARCHIVE'),node('h2','第 '+id+' 楼 · 只读快照'));
 head.append(title,button('返回当前',close));
 const meta=node('section',null,'mj-time'),where=node('div');
 where.append(node('b',[s.时空.日期,s.时空.时间].filter(Boolean).join('  ')),node('small',s.时空.地点||'地点未记录'));
 meta.append(where);if(W.__MOJIN_STATUS_OWNER__?.showHistory)meta.append(button('在状态栏查看',()=>toStatus(id)));
 box.append(head,meta);
 const {姓名,...profile}=s.主角;
 const p=section(box,'主角 · '+(姓名||'未命名'),profile);p.open=true;
 const people=node('details');people.append(node('summary','人物与归档'));
 for(const group of ['在场','不在场','已归档']){
  const rows=Object.entries(s.人物).filter(([,p])=>p.分组===group);
  if(!rows.length)continue;
  people.append(node('h3',group));
  for(const [name,person] of rows){
   const {分组,地点,主角知情,...profile}=person;
   if(group==='不在场'&&主角知情===true&&地点)profile.地点=地点;
   section(people,name,profile);
  }
 }
box.append(people);
 const story=node('details');story.append(node('summary','篇章与事件进度'));let states={},flags={};try{states=W.__MJU_EVENT_STATE__?.chapterStates(s)??{};flags=W.__MJU_EVENT_STATE__?.derive(s)??{};}catch(_){}fields(story,{'焦点篇章':ARC_NAMES[s.篇章管理.焦点篇章]??s.篇章管理.焦点篇章});for(const k of new Set([...Object.keys(s.篇章管理.篇章),...Object.keys(states)])){const v=s.篇章管理.篇章[k]??{};const ids=Array.isArray(v.已完成)?v.已完成:[];const blocked=Object.keys(flags.blocked??{}).filter(id=>id.startsWith(k+'-'));section(story,v.名称||ARC_NAMES[k]||k,{状态:states[k]??v.状态,进展:v.进展,参与:v.参与,已完成:ids.map(id=>EVENT_TITLES[id]??id),受阻:blocked.map(id=>EVENT_TITLES[id]??id)});}box.append(story);
 const changes=node('details');changes.append(node('summary','世界线变动'));for(const [k,v] of Object.entries(s.世界线变动??{}))section(changes,k,v);box.append(changes); for(const group of box.querySelectorAll('details'))if(group.childElementCount===1)group.append(node('p','暂无记录','mj-empty'));
 box.addEventListener('cancel',e=>{e.preventDefault();close();});D.body.append(box);if(box.showModal)box.showModal();else box.setAttribute('open','');}
 function undecorate(el){const old=decorations.get(el);if(old){for(const entry of old.paragraphs)restoreDialogueParagraph(entry);for(const [p,card] of old.skills??[]){p.removeAttribute('data-mojin-ability');card.remove();}decorations.delete(el);}el.classList.remove('mojin-floor-immersive','mojin-floor-avatars','mojin-floor-skills');el.removeAttribute('data-mojin-floor-theme');}
 function clear(){for(const [el,bar] of mounted){bar.remove();el.classList.remove('mojin-floor-novel');undecorate(el);}mounted.clear();}
 function setMode(value){if(!['original','novel','immersive'].includes(value)||currentMode()===value)return;if(W.__MOJIN_STATUS_OWNER__?.rememberReading){W.__MOJIN_STATUS_OWNER__.rememberReading(value);schedule();return}if(options().layout===null){mode=value;try{W.localStorage.setItem('mojin:reading-mode',mode);}catch(_){}}else manualMode=value;schedule();}
 function speakerChip(name,person){const chip=node('span',null,'mojin-floor-speaker'),face=node('span',null,'mojin-floor-avatar');chip.setAttribute('aria-hidden','true');chip.title=name;face.dataset.initial=Array.from(name)[0]||'◇';const urls=W.__MOJIN_STATUS_OWNER__?.portraitUrls?.(name,person)??[];if(urls.length){const img=node('img');img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';let i=0;img.addEventListener('error',()=>{i++;if(i<urls.length)img.src=urls[i];else img.remove();});img.src=urls[0];face.append(img);}chip.append(face);return chip;}
 function decorate(el,target,data,bar,m){const extra=bar.querySelector('.mojin-floor-extra');const opt=options(),mode=currentMode(),avatars=opt.dialogue,skills=opt.ability,variables=opt.variables??(mode!=='original');if(mode==='original'&&!avatars&&!skills&&!variables){if(decorations.has(el)){undecorate(el);extra.replaceChildren();}return;}const state=updateBlockState(m.mes);const theme=W.__MOJIN_STATUS_OWNER__?.appearance?.()?.theme??'academy';const revision=W.__MOJIN_STATUS_OWNER__?.appearance?.()?.revision??'';const providerReady=typeof W.__MOJIN_STATUS_OWNER__?.portraitUrls==='function';
 // Do not decorate an actively streaming paragraph. Keep its native host DOM intact.
 const isLast=Number(el.getAttribute('mesid'))===ctx().chat?.length-1;const generating=isLast&&generationBusy();if(generating)retry();const settled=!generating,use=mode==='immersive'&&settled,showAvatars=avatars&&settled,showSkills=skills&&settled;const old=decorations.get(el);const signature=JSON.stringify([mode,use,showAvatars,showSkills,variables,m.mes,data?.主角?.姓名,Object.entries(data?.人物??{}).map(([k,v])=>[k,v?.分组])
,data?.主角?.能力,showSkills?Object.entries(data?.人物??{}).map(([k,v])=>[k,v?.能力]):null,theme,revision,providerReady,state?.complete]);
 if(old?.signature===signature&&old.target===target&&old.extra===extra&&old.paragraphs.every(entry=>target.contains(entry.p)&&dialogueIntact(entry))&&(old.skills??[]).every(([p,card])=>target.contains(p)&&p.nextElementSibling===card)&&old.children===target.children.length&&old.text===target.textContent)return;
 undecorate(el);extra.replaceChildren();const paragraphs=[];const record={signature,target,extra,paragraphs,skills:[],children:target.children.length,text:target.textContent};decorations.set(el,record);
 if(variables&&state){const d=node('details'),q=node('summary',state.complete?'变量更新 · 观测记录（共 '+state.count+' 块）':'变量更新中');d.append(q);if(state.complete)d.append(node('pre',state.body.slice(0,16000)+(state.body.length>16000?'\n…（仅显示前16000字符）':'')));else d.append(node('p','尚未完成的变量块不展开。'));extra.append(d);}
 if(!use&&!showAvatars&&!showSkills)return;if(use)el.classList.add('mojin-floor-immersive');if(showAvatars)el.classList.add('mojin-floor-avatars');if(showSkills)el.classList.add('mojin-floor-skills');el.dataset.mojinFloorTheme=theme;
 const people=new Set([data?.主角?.姓名,...Object.keys(data?.人物??{})
].filter(Boolean));
 for(const p of target.querySelectorAll(':scope > p')){if(p.querySelector('pre,code,blockquote,table,input,button,script,style,a,img,video,audio'))continue;const parts=showAvatars?dialogueParts(p.textContent,people):null;if(parts){const isPlayer=parts.name===data?.主角?.姓名;const entry=renderDialogueParagraph(p,parts,speakerChip(parts.name,isPlayer),isPlayer);if(entry)paragraphs.push(entry);}const skill=showSkills&&!parts?abilityReference(p.textContent,data):null;if(skill){const kind=skill.value.体系==='魔法侧'?'magic':skill.value.体系==='科学侧'?'science':'other';p.dataset.mojinAbility=kind;const card=node('details',null,'mojin-floor-skill');card.dataset.kind=kind;card.append(node('summary','查看技能资料'));fields(card,abilityFields(skill.name,skill.value));p.after(card);record.skills.push([p,card]);}}record.children=target.children.length;record.text=target.textContent;
 }

 let generationLease=0;
 function generationBusy(){
  // Use the same bounded generation state as jump/focus; MVU updates themselves need not hide finished prose.
  try{const shared=W.__MJU_EVENT_STATE__?.hostGenerationBusy;if(typeof shared==='function'){const v=shared();if(typeof v==='boolean')return v;}}catch(_){}
  const c=ctx();try{const v=typeof c.isGenerating==='function'?c.isGenerating():c.isGenerating;if(typeof v==='boolean')return v;}catch(_){}
  const stop=D.querySelector('#mes_stop');if(stop)try{const style=W.getComputedStyle(stop);return !stop.hidden&&style.display!=='none'&&style.visibility!=='hidden'&&stop.getClientRects().length>0;}catch(_){}
  return Date.now()<generationLease;
 }
 function retry(){if(dead||recheck!==null)return;recheck=W.setTimeout(()=>{recheck=null;refreshOne();},500);}
// A normal turn invalidates just the selected floor and the newest reply.
// Structural changes, renumbering and appearance updates still reconcile all.
let full=true;
const dirty=new Set();
function schedule(){full=true;enqueue()}
function refreshOne(id){
  const last=ctx().chat?.length-1;
  if(Number.isSafeInteger(id)&&id>0)dirty.add(id);
  if(last>0)dirty.add(last);
  enqueue();
}
function enqueue(){
  if(dead||timer!==null)return;
  timer=W.setTimeout(()=>{timer=null;sync()},80);
}
function onMutation(records){
  for(const r of records){
    const target=r.target.nodeType===1?r.target:r.target.parentElement;
    const parent=target?.closest?.('.mes[mesid]');
    if(r.type==='attributes'){schedule();return}
    if(!parent){
      // ST appends a .mes directly to #chat, outside any existing floor.
      if(r.type!=='childList'||r.removedNodes.length){schedule();return}
      for(const node of r.addedNodes){
        if(node.nodeType!==1)continue;
        if(node.matches('.mes[mesid]'))refreshOne(Number(node.getAttribute('mesid')));
        else if(node.querySelector('.mes[mesid]')){schedule();return}
      }
      continue;
    }
    if(target.closest('.mojin-floor-tools,.mojin-floor-speaker,.mojin-floor-skill'))continue;
    if(r.type==='childList'&&![...r.removedNodes,...r.addedNodes].some(n=>
      n.nodeType===1&&!n.matches('.mojin-floor-speaker,.mojin-floor-skill')&&
      (!n.matches('.mojin-floor-tools')||!parent.contains(n))||
      n.nodeType===3&&target.closest('.mes_text')))continue;
    refreshOne(Number(parent.getAttribute('mesid')));
  }
}
function targets(){
  const all=full,ids=[...dirty];dirty.clear();full=false;
  if(all){
    for(const [el,bar] of mounted)if(!chat.contains(el)||!el.contains(bar))detach(el);
    return chat.querySelectorAll('.mes[mesid]');
  }
  const changed=[];
  for(const id of ids){
    const el=chat.querySelector('.mes[mesid="'+id+'"]');
    if(!el)continue;
    if(mounted.has(el)&&!el.contains(mounted.get(el)))detach(el);
    changed.push(el);
  }
  return changed;
}
function detach(el){
  mounted.get(el)?.remove();
  el.classList.remove('mojin-floor-novel');
  undecorate(el);mounted.delete(el);
}
function sync(){
  if(dead)return;
  const c=ctx(),next=D.querySelector('#chat');
  if(next!==chat){
    observer?.disconnect();clear();close();exitHistory();chat=next;full=true;
    if(chat){
      observer=new W.MutationObserver(onMutation);
      observer.observe(chat,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['mesid']});
    }
  }
  if(!active(c)||!chat){clear();close();exitHistory();full=true;return}
  if(linked&&!currentHistory())exitHistory();
  if(opened){
    const now=readFloor(c,opened.id,read);
    if(!now||now.stamp!==opened.stamp||JSON.stringify(now.s)!==opened.signature)close();
  }
 for(const el of targets()){const raw=el.getAttribute('mesid');if(!/^\d+$/.test(raw))continue;const id=Number(raw),m=c.chat?.[id];if(!m||m.is_user||m.is_system||id===0){const old=mounted.get(el);old?.remove();mounted.delete(el);el.classList.remove('mojin-floor-novel');undecorate(el);continue;}const target=el.querySelector('.mes_text');if(!target){mounted.get(el)?.remove();mounted.delete(el);el.classList.remove('mojin-floor-novel');undecorate(el);continue;}let bar=mounted.get(el);if(bar&&target.nextElementSibling!==bar)target.after(bar);if(!bar){bar=node('div',null,'mojin-floor-tools');bar.dataset.observation=String(id).padStart(3,'0');const snap=Object.assign(button('历史快照',()=>open(Number(el.getAttribute('mesid')))),{className:'mj-snap'}),selector=node('select');selector.setAttribute('aria-label','阅读模式');for(const [value,label] of [['original','原始模式'],['novel','小说模式'],['immersive','沉浸模式']]){const op=node('option',label);op.value=value;selector.append(op);}selector.addEventListener('change',()=>setMode(selector.value));bar.append(snap,selector,node('div',null,'mojin-floor-extra'));target.after(bar);mounted.set(el,bar);}bar.dataset.observation=String(id).padStart(3,'0');bar.dataset.observationTheme=W.__MOJIN_STATUS_OWNER__?.appearance?.()?.theme??'academy';let data=null;try{const s=read(id)?.stat_data;if(validSnapshot(s))data=s;}catch(_){}const b=bar.children[0],t=bar.children[1],layout=currentMode();b.disabled=!data;if(t.value!==layout)t.value=layout;el.classList.toggle('mojin-floor-novel',layout==='novel');decorate(el,target,data,bar,m);}}

 for(const k of ['CHAT_CHANGED','MESSAGE_SWIPED','MESSAGE_DELETED','MESSAGE_EDITED','MESSAGE_UPDATED','MESSAGE_SENT','CHARACTER_MESSAGE_RENDERED','GENERATION_STARTED','GENERATION_ENDED','GENERATION_STOPPED','GENERATION_CANCELLED']){const stop=listen(k,(type,opts,dryRun)=>{if(k==='CHAT_CHANGED'){close();exitHistory();generationLease=0;modeScope=null;manualMode=null;clear();}if(k==='GENERATION_STARTED'&&dryRun!==true&&opts?.dryRun!==true&&opts?.dry_run!==true&&type?.dryRun!==true&&type?.dry_run!==true){const kind=typeof type==='string'?type:type?.type;if(kind==null||['normal','regenerate','swipe','continue','impersonate'].includes(kind))generationLease=Date.now()+15000;}if(['GENERATION_ENDED','GENERATION_STOPPED','GENERATION_CANCELLED'].includes(k))generationLease=0;
   if(k==='CHAT_CHANGED'||k==='MESSAGE_DELETED')schedule();
   else if(k==='MESSAGE_EDITED'||k==='MESSAGE_UPDATED'||k==='MESSAGE_SWIPED'){
    if(Number.isSafeInteger(type))refreshOne(type);else schedule();
   }else refreshOne(type);
  });if(stop)stops.push(stop);}
 const tail=()=>refreshOne();
 W.addEventListener('mju-focus-change',tail);
 stops.push(()=>W.removeEventListener('mju-focus-change',tail));
 const refreshEvents=['mojin-status-appearance-change','mojin-opening-ready','mju-event-state-ready','mojin-status-owner-ready'];for(const e of refreshEvents)W.addEventListener(e,schedule);schedule();return {open,close,history:currentHistory,exitHistory,refresh:schedule,refreshCurrent:tail,getMode:currentMode,setMode(value){if(!dead&&active(ctx())&&!currentHistory())setMode(value);},destroy(){if(dead)return;dead=true;W.clearTimeout(timer);W.clearTimeout(recheck);observer?.disconnect();for(const stop of stops)try{stop();}catch(_){}close();exitHistory();clear();for(const e of refreshEvents)W.removeEventListener(e,schedule);css.remove();}};}
if(typeof window!=='undefined'&&window.parent?.document){const W=window.parent;W.__MOJIN_FLOOR_UI__?.destroy?.();const ui=createFloor(W,id=>{const opt={type:'message',message_id:id};let raw=null;try{raw=typeof getVariables==='function'?getVariables(opt):null;}catch(_){}if(validSnapshot(raw?.stat_data))return raw;try{if(typeof Mvu!=='undefined'){const v=Mvu.getMvuData?.(opt);if(validSnapshot(v?.stat_data))return v;}}catch(_){}return raw;},(k,fn)=>{const t=typeof tavern_events!=='undefined'?tavern_events[k]:null;if(!t||typeof eventOn!=='function')return;const r=eventOn(t,fn);return ()=>{if(typeof r==='function')r();else if(r?.stop)r.stop();else if(typeof eventRemoveListener==='function')eventRemoveListener(t,fn);};},()=>typeof getVariables==='function'?getVariables({type:'chat'}):null);W.__MOJIN_FLOOR_UI__=ui;let stopMvu=null;let ended=false;if(typeof waitGlobalInitialized==='function')Promise.resolve(waitGlobalInitialized('Mvu')).then(()=>{if(ended||W.__MOJIN_FLOOR_UI__!==ui||typeof Mvu==='undefined'||!Mvu.events?.VARIABLE_UPDATE_ENDED)return;const r=eventOn(Mvu.events.VARIABLE_UPDATE_ENDED,ui.refreshCurrent);stopMvu=()=>{if(typeof r==='function')r();else if(r?.stop)r.stop();else if(typeof eventRemoveListener==='function')eventRemoveListener(Mvu.events.VARIABLE_UPDATE_ENDED,ui.refreshCurrent);};ui.refresh();}).catch(()=>{});const originalDestroy=ui.destroy;ui.destroy=()=>{ended=true;try{stopMvu?.();}finally{originalDestroy();}};window.addEventListener('pagehide',()=>{ui.destroy();if(W.__MOJIN_FLOOR_UI__===ui)delete W.__MOJIN_FLOOR_UI__;},{once:true});}
