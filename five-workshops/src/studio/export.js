import { savings } from '../core/savings.js'
import { icon, $, dialog, dl } from './dom.js'
import { trialSvg, printFile } from '../core/print.js'
import { stats, title, kindIcons } from '../core/patterns.js'
export function printTrial(S, piece) {
  $('modal').close()
  $('paper').innerHTML = trialSvg(S, piece)
  requestAnimationFrame(() => requestAnimationFrame(() => window.print()))
}
export function exportsDialog(S, mode, selected) {
  let a = stats(S),
    sample = mode === 'banner' ? S.pieces.find((p) => p.k === 3) || selected() : selected()
  const btn = (id, ic, title, desc) =>
    '<button class="download" id="' +
    id +
    '">' +
    '<span class="fileIcon">' +
    icon(ic, 20) +
    '</span><span>' +
    title +
    '<small>' +
    desc +
    '</small></span><span class="svgBadge">SVG</span></button>'
  dialog(
    'Print &amp; export',
    '<p>' +
      S.W +
      ' × ' +
      S.H +
      ' cm · ' +
      S.pieces.length +
      ' pieces' +
      (S.poster ? ' + poster' : '') +
      ' · ' +
      savings(S).headline +
      '</p>' +
      (a.qty > S.pieces.length
        ? '<div class="warn">Only the ' + S.pieces.length + ' placed pieces will be included.</div>'
        : '') +
      btn('clean', 'photo', 'Banner artwork', 'Print the full-size banner without cut marks.') +
      (sample || S.poster
        ? btn(
            'both',
            'cut',
            'Artwork with guides',
            'Print the full-size design with cuts, folds and seams.',
          ) +
          btn(
            'separate',
            'auto',
            'Guide layer only',
            'Overlay the transparent guide on the artwork at the same size.',
          )
        : '') +
      (sample
        ? '<h3>A4 test print</h3><label><select id="trialPick" aria-label="Trial pattern">' +
          S.pieces
            .map(
              (p) =>
                '<option value="' +
                p.id +
                '" ' +
                (p === sample ? 'selected' : '') +
                '>' +
                title(S, p) +
                (p.k === 3 ? ' · full size' : ' · reduced model') +
                '</option>',
            )
            .join('') +
          '</select></label><div class="flex mt"><button class="mint" id="paperPrint">' +
          icon('print') +
          'Print A4</button><button class="line" id="paperFile">' +
          icon('download') +
          'A4 SVG</button></div><p class="note">Use landscape A4 at 100%, with margins and headers off. Check the 5 cm bar before cutting.</p>'
        : '') +
      '<p class="note">All SVGs use RGB and live Arial text. Check fonts, image resolution, bleed and colour with the printer. These guides are for hand cutting.</p>',
  )
  $('clean').onclick = () => dl('artwork.svg', printFile(S, 'art'))
  if (sample || S.poster) {
    $('both').onclick = () => dl('marked.svg', printFile(S, 'both'))
    $('separate').onclick = () => dl('guides.svg', printFile(S, 'patterns'))
  }
  if (sample) {
    const pick = () => S.pieces.find((p) => p.id === $('trialPick').value)
    $('paperPrint').onclick = () => printTrial(S, pick())
    $('paperFile').onclick = () => dl('A4-' + kindIcons[pick().k] + '.svg', trialSvg(S, pick()))
  }
}
export function help(reset) {
  dialog(
    'Making a second life',
    `<h3>1. Design one banner</h3>
 <p>Set the size first, then edit the sample event, illustration and colours. Upload a transparent PNG logo or a background photo. Photos are stored locally at up to 3,200 pixels on the long side.</p>
 <h3>2. Find your cuts</h3><p>Open Cut plan and choose quantities. The starting crops are hand-picked. The planner compares several packing attempts, favouring pieces that fit, larger used areas, varied front colours and fewer headline fragments. It leaves about 3 mm between pieces. It may miss a better arrangement.</p>
 <p>The date and venue are protected by default. Enable Hide date inside the tote hem to print the date on the inside turn of a 2 cm hem. Without a tote the date stays in the header. Disable the souvenir poster to use its area for more products. Choose your edge allowance to avoid hems and eyelets. After changing artwork, use Repack to reconsider the crops. Repacking replaces manual placements. Undo restores them.</p>
 <h3>3. Compare and inspect</h3><p>Compare layouts checks alternate compositions, other print sizes and ways to add wallets. The search samples a limited range and allows up to 12 of each product. Look at the previews before applying a layout. To change a composition yourself, select one under Artwork.</p><p>Choose Fold in 3D and play or scrub. Drag the model to rotate it, use the view presets or click any assembly step. Green dashes mark creases. Select a step to replay it. Use Show result and Show flat to switch between the finished product and the cut. Use Guided for a close-up of each join and Full to keep the whole pattern visible. The side view follows the moving tongue under the paper. The time slider runs both ways.</p><h3>4. Make a sample</h3><p> Print a full-size card wallet on A4 paper. Cut the solid outline and red slits first. The wings hook together before the lid closes. Practise on paper, then test a scrap of the intended stock for creasing, slot fit and tear strength. Avoid brittle or fraying stock.</p>
 <p>The tote needs separate webbing and sewn seams. Thickness adjusts layer spacing in the preview. Actual material stiffness, slot fit and load capacity require physical tests.</p>
 <h3>How the estimate works</h3><p>The optional poster reserves the upper left of the print and fits the event lettering inside it. Material used is the sum of the cut shapes (including this poster when selected) divided by the whole banner, including seam allowances in the shapes. It excludes extra webbing and makes no assumption about emissions saved.</p>
 <h3>Design references</h3>
 <p><a target="_blank" rel="noopener" href="https://freitag.ch/en_NL/mission/circular-services/bag-customization">FREITAG F-Cut</a> inspired crop selection. <a target="_blank" rel="noopener" href="https://studiomatthews.com/project/its-in-the-bag/">Studio Matthews</a> and <a target="_blank" rel="noopener" href="https://www.bannerbags.co.uk/The-process.php">Banner Bags</a> show real conversions.</p>
 <p><a target="_blank" rel="noopener" href="https://anranqi.github.io/Rags2riches.github.io/">Rags2Riches</a>, <a target="_blank" rel="noopener" href="https://github.com/deepnest-next/deepnest">Deepnest</a> and <a target="_blank" rel="noopener" href="https://github.com/juj/RectangleBinPack">RectangleBinPack</a> informed the planning approach. This version uses its own simpler search and original trial patterns.</p>
 <p><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=It0xOzfRvAw">Vinyl tote walkthrough</a> · <a target="_blank" rel="noopener" href="https://www.free-tutorial.net/2023/05/banner-tote-bag-tutorial.html">Sewing reference</a> · <a target="_blank" rel="noopener" href="https://doi.org/10.1016/j.scitotenv.2025.179085">Banner reuse study</a></p><p class="note">Your last design stays in this browser if local storage is available.</p><button class="line full" id="resetAll">Restore sample design</button>`,
  )
  $('resetAll').onclick = () => {
    $('modal').close()
    reset()
  }
}
