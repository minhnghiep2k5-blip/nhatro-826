param([string]$RepositoryRoot = (Resolve-Path "$PSScriptRoot/../..").Path)
$ErrorActionPreference = 'Stop'
$qaPath = Join-Path $RepositoryRoot '.local/slides-refresh-20261220'
$sourcePath = Join-Path $qaPath 'previous.pptx'
$targetPath = Join-Path $RepositoryRoot 'report/deliverables/Slide_Bao_Ve_DATN_Nha_Tro_826.pptx'
New-Item -ItemType Directory -Force $qaPath | Out-Null
if (-not (Test-Path -LiteralPath $sourcePath)) { Copy-Item -LiteralPath $targetPath -Destination $sourcePath }
$markdown = Get-Content (Join-Path $RepositoryRoot 'report/deliverables/SLIDE_BAO_VE_DO_AN.md') -Raw -Encoding utf8
$content = @([regex]::Split($markdown,'(?m)^## ') | Select-Object -Skip 1 | ForEach-Object {
 $lines = $_.Trim() -split "`r?`n"
 $title = $lines[0] -replace '^\d+\. ',''
 $body = @($lines | Select-Object -Skip 1 | Where-Object { $_.Trim() -and -not $_.StartsWith('Ghi chú:') })
 $notes = @($lines | Where-Object { $_.StartsWith('Ghi chú:') } | ForEach-Object { $_.Substring(8).Trim() }) -join "`r"
 [pscustomobject]@{title=$title;body=$body;notes=$notes}
})
if($content.Count -ne 14){throw 'Expected 14 slides in source Markdown'}
function Color([int]$r,[int]$g,[int]$b) { return ($r + 256*$g + 65536*$b) }
$navy = Color 16 42 74
$teal = Color 0 139 139
$ink = Color 35 49 65
$muted = Color 90 110 130
$white = Color 255 255 255
function AddText($slide,[string]$text,[single]$left,[single]$top,[single]$width,[single]$height,[single]$size,[int]$color,[bool]$bold=$false) {
 $shape = $slide.Shapes.AddTextbox(1,$left,$top,$width,$height)
 $shape.TextFrame.MarginLeft=0; $shape.TextFrame.MarginRight=0; $shape.TextFrame.MarginTop=0; $shape.TextFrame.MarginBottom=0
 $shape.TextFrame.WordWrap=-1; $shape.TextFrame.AutoSize=0
 $range=$shape.TextFrame.TextRange; $range.Text=$text; $range.Font.Name='Segoe UI'; $range.Font.Size=$size; $range.Font.Color.RGB=$color
 if($bold){$range.Font.Bold=-1}else{$range.Font.Bold=0}
 $range.ParagraphFormat.SpaceAfter=16
 $shape.Width=$width; $shape.Height=$height; $shape.Left=$left; $shape.Top=$top
 return $shape
}
$pptExport = New-Object -ComObject PowerPoint.Application
try {
 $deckExport=$pptExport.Presentations.Open($sourcePath,0,0,0)
 try {
  for($i=1;$i -le 14;$i++) {
   $slide=$deckExport.Slides.Item($i); $entry=$content[$i-1]
   for($j=$slide.Shapes.Count;$j -ge 1;$j--) {
    $shape=$slide.Shapes.Item($j)
    if($shape.HasTextFrame -and $shape.TextFrame.HasText){$shape.Delete()}
    elseif($shape.Top -ge 90 -and $shape.Top -lt 500){$shape.Delete()}
   }
   if($i -eq 1){
    $null=AddText $slide 'ĐỒ ÁN TỐT NGHIỆP H01' 72 55 820 35 19 $teal $true
    if($i -eq 9){$null=AddText $slide 'Chưa hỗ trợ điều chỉnh tổng quát kỳ đã thu hoặc quyết toán.' 60 455 840 40 18 $teal}
    if($i -eq 10){$null=AddText $slide 'SSE chia câu trả lời đã hoàn tất. Chưa truyền token trực tiếp.' 60 455 840 40 18 $teal}
    if($i -eq 12){$null=AddText $slide 'Kết quả cục bộ theo phạm vi đã thử, chưa đại diện tải hosting.' 60 455 840 40 18 $teal}
    $null=AddText $slide 'NHÀ TRỌ 826' 72 112 820 70 44 $white $true
    $null=AddText $slide $entry.body[0] 72 200 810 115 28 $white
    $null=AddText $slide (($entry.body | Select-Object -Skip 1) -join "`r") 72 350 810 90 20 $white
    $null=AddText $slide 'Bằng chứng cập nhật ngày 20/12/2026' 72 480 800 26 14 (Color 160 195 219)
   } elseif($i -eq 14) {
    $null=AddText $slide $entry.title 72 62 820 70 34 $white $true
    $null=AddText $slide ($entry.body -join "`r") 72 163 810 280 23 $white
    $null=AddText $slide 'Dữ liệu demo mô phỏng. Nghiệm thu theo từng phạm vi.' 72 480 820 28 15 (Color 160 195 219)
   } else {
    $null=AddText $slide $entry.title 43 20 870 55 30 $white $true
    if($i -eq 8) {
     $table=$slide.Shapes.AddTable(7,2,60,110,840,275).Table
     $rows=@(@('Khoản tính','Số tiền (đồng)'),@('Tiền phòng','1.500.000'),@('Điện: 40 kWh × 3.500','140.000'),@('Nước: mỗi phòng/tháng','15.000'),@('Wi-Fi','100.000'),@('Rác: 2 người × 20.000','40.000'),@('Tổng hóa đơn','1.795.000'))
     for($r=1;$r -le 7;$r++){for($c=1;$c -le 2;$c++){$cell=$table.Cell($r,$c).Shape;$cell.TextFrame.TextRange.Text=$rows[$r-1][$c-1];$cell.TextFrame.TextRange.Font.Name='Segoe UI';$cell.TextFrame.TextRange.Font.Size=19;$cell.TextFrame.TextRange.Font.Color.RGB=$ink;if($r -eq 1 -or $r -eq 7){$cell.TextFrame.TextRange.Font.Bold=-1}}}
     $null=AddText $slide 'Đã thu 1.500.000 đồng. Còn phải thu 295.000 đồng.' 60 410 840 55 24 $teal $true
    } elseif($i -eq 11) {
     $null=AddText $slide '10/10 tình huống đạt trong bộ câu hỏi cố định' 60 105 840 65 28 $teal $true
     $table=$slide.Shapes.AddTable(4,2,60,190,840,180).Table
     $rows=@(@('Nguồn xử lý','Số tình huống'),@('Gemini thật','7'),@('Hỏi làm rõ','2'),@('Chặn dữ liệu riêng','1'))
     for($r=1;$r -le 4;$r++){for($c=1;$c -le 2;$c++){$cell=$table.Cell($r,$c).Shape;$cell.TextFrame.TextRange.Text=$rows[$r-1][$c-1];$cell.TextFrame.TextRange.Font.Name='Segoe UI';$cell.TextFrame.TextRange.Font.Size=22;$cell.TextFrame.TextRange.Font.Color.RGB=$ink;if($r -eq 1){$cell.TextFrame.TextRange.Font.Bold=-1}}}
     $null=AddText $slide 'Đã sửa chuẩn hóa chữ Đ và suy đoán tầng khi câu hỏi mơ hồ.' 60 405 840 65 23 $ink
    } else {
     $null=AddText $slide ($entry.body -join "`r") 60 120 840 330 26 $ink
    }
    if($i -eq 9){$null=AddText $slide 'Chưa hỗ trợ điều chỉnh tổng quát kỳ đã thu hoặc quyết toán.' 60 455 840 40 18 $teal}
    if($i -eq 10){$null=AddText $slide 'SSE chia câu trả lời đã hoàn tất. Chưa truyền token trực tiếp.' 60 455 840 40 18 $teal}
    if($i -eq 12){$null=AddText $slide 'Kết quả cục bộ theo phạm vi đã thử, chưa đại diện tải hosting.' 60 455 840 40 18 $teal}
    $null=AddText $slide 'NHÀ TRỌ 826   /   H01   /   20.12.2026' 43 510 820 23 12 $muted
    $null=AddText $slide "$i / 14" 875 510 60 23 12 $muted
   }
   $noteSet=$false
   foreach($placeholder in $slide.NotesPage.Shapes.Placeholders){if($placeholder.PlaceholderFormat.Type -eq 2){$placeholder.TextFrame.TextRange.Text=$entry.notes;$noteSet=$true}}
   if(-not $noteSet){throw "Speaker notes placeholder missing on slide $i"}
  }
  $deckExport.SaveAs($targetPath,24)
  $renderPath=Join-Path $qaPath 'final'
  New-Item -ItemType Directory -Force $renderPath | Out-Null
  $deckExport.Export($renderPath,'PNG',1600,900)
  $deckExport.SaveAs((Join-Path $qaPath 'slides.pdf'),32)
  $checks=@(foreach($slide in $deckExport.Slides){foreach($shape in $slide.Shapes){if($shape.HasTextFrame -and $shape.TextFrame.HasText){[pscustomobject]@{slide=$slide.SlideIndex;name=$shape.Name;overflow=($shape.TextFrame.TextRange.BoundHeight -gt ($shape.Height+2));boundHeight=$shape.TextFrame.TextRange.BoundHeight;height=$shape.Height}}}})
  $checks | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 (Join-Path $qaPath 'layout-check.json')
  Write-Output "Exported $($deckExport.Slides.Count) slides; overflow text boxes: $(@($checks | Where-Object overflow).Count)"
 } finally {$deckExport.Close()}
} finally {$pptExport.Quit()}
