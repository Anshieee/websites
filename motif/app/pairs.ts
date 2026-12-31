// Directed duets. Rows and columns are permanent catalogue IDs, never list
// indices. Each entry names the scene, the work interaction and a second
// composition to bring into that scene. Eight consecutive partners per group.
// 1 fan · stepped · chrome · layers · hills · frame · plates · index
// 9 vista · wash · room · echo · curtain · mark · orbit · mirror
// 17 console · desktop · shelf · surround · initial · world · fog · deck
// 25 gallery · slash · tape · board · window · tapes · beads · bands
// 33 threshold · year · path · weave · dial · spine · lens · fold
// 41 screen · signature · film · menu · mask · crop · credits · cards
export const duets=[
'',
/* Premotio */
'--- BbB AoA DfO EiA FgB GkG HaH   IcI WjW KlK LnX MeM NhN OoO PfP   QlQ RkR SbS TdT UjU VhV CcC QgQ   WcW VmV SlS GdG AeA YkY ToT HbH   EcE XnX VdV GjG OpO XcX PiP VfV   RlR TmT CgC HhH ZfZ AbA WgW YdY',
/* Zeitler */
'AjA --- VcV BfB EjE MnM GdT HaA   WiW JjJ WeW LbB MjW NmG OoO PcB   BpB RbB SjF TeG UiM VdK ImI DaB   WjF VhB ZbH GmY WbW YgK OoT BeB   FiF XbQ AbA MjM UpO KhB PeF VfB   FlF JmJ CjO NmN ZnB HbH AbA YjK',
/* Rebellion */
'CgC XbX --- DoK IeI FgQ RdV XhV   CfC PgP QlQ ZoG CcX HnH OgA PcI   QpO RlV SkK TgV UpB VgG ImE DlD   FcP VnD SlV TdT XbX YlV OoO VhV   CaC XnO ZgZ GkW OpQ XfV QoQ VfG   RgB NmN CnX HmB VcV XkX AgO YlB',
/* Rasa */
'AfV DbD QoQ --- EiT RpR GdD HaR   KcK JiF KlD LaZ AeH HbV DoD PlV   QkF RlD SaR TfF UaF GgD IfA DpF   WjQ VhG ZkL RgR KbK YlD ToQ RdR   FiB XnG VoQ GeH OpK XhR QfV VaD   RlX KjK CgV HaG ZfQ HbD WdG YkV',
/* Siman */
'AiA BjF JgJ EfE --- WcW GdA HaI   EiE JjB KbV LiQ MjJ NeF PoP EjW   QbA RkK SjW TiC UeA GdW IcW KaG   PjB VeX WkW GmB WiW YbR ToB EhE   EaW CnC AjF MiB OpT XiW PeB VfW   FgQ JmB EcE HhA WeW HiF CjC YdQ',
/* Griflan */
'AgW BmB OoO DfF WjW --- YdG XbX   FcF JgK RlF LhL MgG NeT QpK PcJ   QgK RkF SdP TmK UjK VgF IfF DpK   WcK VnQ SlF YdA AeF YgF ToW HkK   EbP XnB VgD GeF OpF XcB QiE VfF   RgK JmO CmB HhF ZfE AbG WgB YkF',
/* Illustrated stories */
'GdG WbG YkY RfR EjG TgT --- HaH   GiG JjG RlR LeR MjV NdB GoG PgF   QlG RkD SbG TdB UeG VgB CiG RaR   WjG VhF SkG GmK WiG YlG ToG HkG   FaG XnF AgG GeK UpD XbG PiG VdK   RgG JmG CkG NmK ZeG HbK AdF YjG',
/* Grids */
'HnH XjK CkC DaH HiH FlV RdR ---   EbE KjE RlG LaV MeA HhM DoT PbE   QaT RkA SaB TdA XjX GfA IbR DlA   WbA VnA ZkZ GdV WaB RgH ToA HfA   CaA XnA VaK GbA QpA XhA PiT VfA   RaA KmA CgE HmT ZnH XbR AhT YkX',
/* Son Daven */
'AcI WjW IoI DgJ JbJ IcE GdK HbE   --- EjC KfJ LeW McP NmW PoI WgK   QlI RbW SkI TiW UeC VdE IcK QpW   PjE VhE SlI GmW WiI YkW IoA EbW   FaW XnW AgW MjE OpE XcI PeW VfE   RlW JmW CgW NhW ZcI HbW AeI YdW',
/* David Whyte */
'AjJ MeM WcW KfY EjC TgJ GdJ IbF   IiJ --- RjR LmK WeB NjJ PoJ PgO   JeG RkJ SjJ TdJ UbJ VgJ IcJ KlJ   WjJ VmJ YkJ GgJ AeJ YjJ ToJ EhJ   FiJ XnJ AjJ GeJ UpJ XcJ PiJ WfJ   RbJ JmF CjJ NmJ ZeJ HbJ WiJ YdJ',
/* Kriss */
'AfD BeJ QkX DpD EcE FlF GdR HaS   WiB JjJ --- LnH MgK NhA OoQ PfD   QgR RlH SbT TdR UjR VgT IfH DkY   WcR VhK SlB RmD KiT YgB ToX HbT   EaK XnR VdB GjR QpB XcK PeR VfO   RkH JmC CgR HhR ZfX AbC WlR YdR',
/* Silencio */
'AnL BhA LoL DfL EjB FgL GkX XaL   IcL WjN RlH --- MmX HnR ZoV PbX   QlL RkL ShX TdL LeU VgL CcX DpL   WjL VnL SlT GmL AeH YkL ToL HhL   EaL XnL VgL MeL OpL XhL LiL VfL   RlL JmL CfL NmL ZgL HbL AcL YdL',
/* Editorial New */
'MjM BjB CeM WfM EiM FgI GdW HaM   WcM JjM KbM LmC --- NjQ PoM PgM   QeX RkM SjM TdM KjB VhM IcM FaM   WjM VbW SkM GmM WiM YgM ToM LhM   EiM XnM AjM GjM UpM XcM PiM VfM   RlM JmM CcM NmX ZeM HbM AbM YdM',
/* Pentagram */
'ThT BbN CkC DfN EiN WgH GdH HaK   IcN JjT KlT LnT MeN --- OoW PcN   QpN RkY SbD TdN UjN VgS ImL SlH   WcS VnS ShN GmS AeN YlX NoO HkS   EaS XhT VdN MjT OpH XbT PeN VfN   RgY JmD CgS NmM ZfS HbS WiN FdT',
/* Lusion */
'AoO BcO QgO DpV EjF FfO GdO XkO   IcO WjO RlO LnO McO NmO --- PgQ   QpP RgO SkO ToO UjO VdO IfB DlO   WcO VhO YkO GmO WiO YgO OoY HbO   EiO XnO VgO GeO OpO XcO QfO VaP   RlO JmY CnQ HhO ZgO AbO WgK YdO',
/* Unseen */
'PcP MjV CoP DgP EeP FmP GdB HbB   IcP WjP KfB LeP WgI NhP OoZ ---   QlD RkP SjH TdE UiP VgP IcO DpH   PjD VnP SlP GmP WiP YlP ToP EbP   FaT XnP AgE MeX OpP XcF PeA VfT   RgP JmP CjP BmA ZfP HbP AcP YdP',
/* Playdate */
'AgQ VbV YpY DgQ KdQ RfD GkQ LaD   WhD JcQ RiY ZnY KlS HkD OgY DpY   --- QlQ SmQ GdQ UpQ TgQ EiQ QfV   WeK VnR ShQ GkS AiQ RgQ GoO HdQ   SaK XlY VeY GgQ QiY KkG PpY YfQ   RpT BmQ CgY NhQ ZkY XaQ AcQ YlT',
/* Poolsuite */
'RgR AmA QlT RpT WeK FkR YdR HhR   CiW GjR RfP LkD MhR NlS ToR PgR   RgW --- SkR RdD UjR GgR WiR QpE   FgH XnY YlR YmR KbR RkT OoR VdR   IaR ChK AlR GjY QfR XkY PeK VaR   RlR JbR CcK HmR ZgR HbH AkY YfR',
/* Stripe Press */
'SgS WjH YlB DkS EbE FiS GmS HaT   WbF KjS ReS XaL MjS NmX OdS PcA   SlH RkS --- TdS UjS YgY IfS SaK   FjK VbH SkX GdX WjS RlK ToS ShX   KbX AnS BeX GkS QpS XiS PjS VfA   RaS JmS CbT HhS ZkD HbB AiS YjD',
/* OFF+BRAND */
'AdT TjT YcF DgG EjH FdG GmG HkX   WfY GeY RlK LoF MjH NcY OgB PpT   QkY RgR SaY --- UmT VdH IcT FgI   TeT VnT GkY YdG WbD YgE OpK RhY   FaY XgV AgH GjN TpX XcN UeH VdH   RmD JkH CnH HmH ZgT AbT AcH YlH',
/* Armadillo */
'UmU BjU QeU DmD EiU FdU GjU XaU   WcU BmJ KfU LbU HjB NbU OpU PeU   QgU RlU SjU TmU --- VdU IcU DaU   WmU VhU SlU GbU WiU YjU ToU KeU   FjU XnU VgU GeU UpU XbU PiU VfU   RkU KgB CmU HmU ZjB HbU WeU YdU',
/* Bruno Simon */
'VgV YbY OgQ DoX IdI TdK GfV HkH   EiH WdV RgX LoX GeY NlK QpX PcF   QlV RkX YdV TeX UmV --- IcV QgX   WgV XnM SlK GmF AfV YkH ToV VhF   CaV XgE AdT GjV OpV AfB QiX VaX   RlV JmV CkF HhV ZnF HbV WcV YgA',
/* Igloo */
'IcC MjM FpI KoC EjJ WgC GdC AaE   EcI PiI KfC LhI McC NiC OgC PeC   QgC RlC SbC TdI UjW VgI --- DpC   IcI VfC YkC GmC WjC YlC OoC EhC   FiI XnI WdC MeC OpI XcD QeC VfC   RgC JmE CcI NmC ZnC AbI PgE YdC',
/* Teenage Engineering */
'DaK KbB QlD QfW EeA RgW SdY XaK   FcT JbM RlD LnZ WjU HmE OoD PcG   QpB RkI SlE TdP KeU VgC IfD ---   KgC XnI SkD GdI WiY YlI TpF RhI   FaD XiD VgI GjI QlC XhV PeI VfI   DkI JmI CgD SaD ZpK HbE AcD YlI',
/* Monet 100 */
'AjW BpG PcP DfW EiF FgW GdF XbW   IjP JgW KeW LcN MbL NeF OoF PiS   QbG RkT SjW TdK UmF VgW PmF DaT   --- VhW WkF GmW WiF YbW ToW EhW   EjH XnW AjW GeW UpW XcW PpW VfW   RlW FdW CjW NmW ZgW HbW WgW YdW',
/* Monument */
'VnX XbX ClV DfV AgV TcX GkV HaX   IhV BcV RfV LnV VjV NmV ZoH PgW   QkZ RlV XhZ TdZ UbX GgX IcW QpV   WcX --- SlZ YdV AeZ YgZ ToV VhV   KbZ KnG ZdV GmP OpG XcZ PeV VgZ   RkZ JmX CnV HhZ ZfV HbZ AfX YlZ',
/* Sweet Tape */
'SkY VhB QgQ DkY WjS YpY GdY HaS   FeS JdS RlS LhS NbB HnB OgL PfB   QlS RgS SmL TkB UeB VdS CiS DlZ   WgB XnZ --- GkY WbE YlB ToH HgD   EaS KhV VgS GeV QpZ XkB PiZ VfY   RpE RmK CgZ NmY ZhS AbS AkZ YdS',
/* Garcy */
'TgG BjT YkG DdG EmY FgB GdT XaG   WiT JmT RgG LbG MeF NdG ToG PkG   QpT RlG SbG TdT UjY GgG CcG DmG   WjG VnG SkG --- KdF YfG OoG HhG   FiG XnG AgG MjG UpB XkG PeG VfG   RbH JgG CjX NmG ZdG HaG AcG YlG',
/* Casa Momo */
'AbF WjW IcW KfA EjE WgA GdW HbA   IiA JjA KeA LmA MgW NhA PoA PeA   QlA RbA KjA TdA UmW VgA EcA DaA   WcA ViA BbA GmA --- YjA ToA KhA   FaA XnA AeA MjA OpA GbF PiA VfA   RgA JmA CcA NmA ZeA HaA WbA GdY',
/* Arc */
'YlY XjX CgL HkC IbJ TgY KdB XaH   WcJ JmK RlJ LkF SjH AnL OgK PfK   IpH RmO SlJ TkY SeU VdF CcE HlK   WjW XnF YhJ GmR AeJ --- OoB HlV   FaJ HnX PgV GjD QpY XhY AiZ VfB   RkG BmK CgY HmD ZfO HbF ScW YgY',
/* Continuance */
'OoO BmB PoN DgT EjT FpN GdP XkY   IcQ JjO TeN LoM WcT NhT OgT PcT   QlO RkN SbB TdO UiT VgN IfT GaD   WjN VnN YkT GmN WiT YgN --- EhZ   FbN XnN AoO GeT UpN XcE QpT VfT   RlN JmT CcN GnN ZgN HaN AeB YdN',
/* Fine Acts */
'HhZ VjV YkH DfQ EdO FgZ GhE XaP   WiK JdB RlI LhJ MjN NmO ToE PgH   QkE RgB SlN TdH UeZ VdK IcP QlB   WjO XnK SlE GkE AeW YpY OoB ---   KaP ChB VgP GjE OpF PhH PiB VfE   RmB BkB CgO HmP ZnB HbH AcT YdE',
/* PDA */
'FaF WbK CiC DpS EeW KfK GdS HaR   IbI WjF KlF XnH MeE NcJ PgC PiE   QkF RmF SaF TdF UjE VgJ IcE DbH   WjW VhE SlE GkF WiE YgF OoB HfF   --- XbF AeE GjF QpP XaF PeE VfF   RlF JmF CcE NaF ZnF HbE AcF YdF',
/* Daddy Yankee */
'LnT VjV MgC EfD PiE FkF FmG LaX   IcX BjJ RgX YnV MjX HhZ UoL PpM   QlX RkK SiX TdX ObU VgZ CcX SlH   WbF XhX LkU GdX AeX YlX ToA VnS   FaX --- AgO GjX HpB XcX MeI VdX   RkX KmJ CnX QmN VgZ HbA AhX YiG',
/* Two26 */
'AgA BbB OgO DoO EiA TfA GdM HhA   WcA JeA RkA LgO MmA NhP TpA PfJ   QlP RgE SbP TdJ UjA VdA IcO HlR   PeP VnA ShA GmJ WiB YkA VpJ HkB   EaA XnA --- GjA OpA CgX PiA VfK   RlA JmA CgA NmA ZdA HaA WcA FdD',
/* Where Opportunity Takes Root */
'GdG GeQ YcG DfG EeG FmJ GkG HaG   WjG JiH KbE LmB MeG NjK OoG PgI   BdA RlW SjK TdG UeG VgP IcG DkJ   WjG VnG SkG GmG WbG YgG ToG HhG   FiG XnG AdG --- UpG GbP PeG VfG   RkG JmG CcG NmG ZjG HbG AiG YdG',
/* Prägen Hätlen */
'QgQ BjJ QcJ FpF EiQ FcT GkQ XaQ   WcJ PjJ KlQ LmK MjQ NmW OoJ PgQ   QpQ RlQ SbQ TdP UjQ VgQ IcQ QpQ   WjQ VhQ SkQ GdQ WiQ YgQ ToQ HbQ   FaQ XnQ AoQ MeQ --- XcQ PpQ VfQ   KgR JmQ CgQ NhQ ZfQ XpQ WcQ YiG',
/* Huxley */
'XdI BbA CnF KfH EiP FgM GdI SaH   PcE JjE KgI LoI XcG HgM OpM PfC   SlR RkM HbA TdV UmM VgM CiM RaD   WjM VnT SlM GkM WbF DlB ToM GhE   FiM XnM AhZ GeM UpW --- CpP VfG   RlM JmC CcM OmH BnK XaM SgA FdV',
/* Polpharma */
'AoP BmS QpP DfP EiI FgI KdG HaP   WcP JjP KfP LpP MeP NhN OoP PiP   QgK RlP SbM TdM UjP VdD IcP XpY   WjP VnP SkP PmG WbP YkP ToP EhP   FaF XnP AgP GeB OpM XcS --- VfP   RlP JmH CgP NmP ZfP HbP AcP YdP',
/* La boîte */
'AfD BbS YgM DfK EiD RgT GkB HhV   WcM JjD KlK LnR MjK NfH OoK PfM   QlV RkD SbV TdW UeU VgV EoK DpW   WjV XnV SkV GmK AiV YlV ToT VhH   FaK XfX VdB GeK QpV XcK PiD ---   RlK JmV CkB HmV ZgK HbV AcK YdB',
/* Artemii */
'RaR BbR CkR DgR EjR FdR GmF XaJ   IcC JiR RlR LhT MjR NhR OgR PiR   KpA SkR SaR TdR UeR VgR IcR DlR   WjR VnR SkR GdR WiR YlR ToR HkR   FbR XnR AgR GeR OpR XcR QpR VfR   --- JmR CgR NmR ZfR HbR BcD YdR',
/* Carter Ogunsola */
'GjJ WjW YgK DkJ EjM FcH GdJ HaW   IcK WeG RbJ LgW MeD NjS OoD PgD   QdD RlK SkS TmD UmD VgB IfT DaK   WjD VnM SlB YgG WiK YkD ToO HhT   FeD AnX OgF MjD UpK GcK PiS VfS   RlB --- CcK NmK ZgH HbK WbS YdK',
/* PSP */
'WcC BmC OoC DfC WdC FgD GkC HaA   IcE WjC RlC LnC McC NhC QpC PgC   QlC RkC SbP TdC UmC VgC CiC DlC   WcC XnC SlC GdC AeC YgC ToC VhC   FaC VcC VdC GjC OpC XcC PfC VaC   RgC JmC --- HmC ZcC BbC AcC YkC',
/* Kiss */
'HmN BjD YkX DhN EiN FmV GdB HaN   WcN JjD KlL LnZ MjH HmQ ToN PfN   QlN KkW SbN TdN UeN VgN ImN WpH   WjN VnN ShN BmY WiN YgN OoN HkN   FaN XnL AmN GeN UpN HbB PeN VfN   RgN DmJ CgN --- ZhN AbH HcF YdN',
/* Bulletproof */
'ZgZ VbF CfZ DoZ EdZ TgG GkZ XhS   IcV MjZ RlZ LnE AeH NmE OoZ PgZ   QlZ RkZ SiZ TdZ UjV VgT CcZ KaL   WjZ VnZ SlZ GmZ AeH YlZ ToZ HhE   FbZ XnT VdZ GjZ OpJ XcZ PeH VfJ   RgZ BmZ CnC HmZ --- HbB AcZ YkH',
/* SANTAL */
'HaK XjE CbW DpH EiE FbS GdH HkW   IcW WjB KfH LaL MjW NhH OoH PiH   QkH BlR SbH TdH UeH VgH IfH DaH   WcJ XnH SkT GmH WiA YgG ToH EhH   FmH XiY VhH MeH OpH IhP PjB VfH   RkH JmH CgH NaB ZnZ --- GcE YdV',
/* Preymaker */
'AcA WbX CgB DfB EiK FkC GdA XaH   IcB JjH RlB LnA McS NhA OoB PgA   QlA RkA AbS TdS UjS VgW CiB DpA   WjA VnB SlW GmA AeO YlT ToB HhA   FbB JnC GgA MeA PcT XcB PfA VaA   RgT JmA CcS NmT ZgA HbM --- YkT',
/* Delta */
'YiY BjG QgA DkA EjB FcY GdD HaI   WcY JiY RlT LmY MeY NhY OoY PgY   QlY RkY SbA TdY UeY VgY IcY DpY   WjY VnY SkY GmY WiY YlK ToY EhY   FaY XiK FgR GjY UpS WcS PeY VfY   FkV JmY CgY GmQ ZfY HbY AcY ---'
].map(row=>row.trim().split(/\s+/))
