<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Strict//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-strict.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en" xml:lang="en">
<!--#set var="TITLE" value="SDRF Viewer"-->
<!--#include virtual="includes/header.inc.php" -->
<link rel="stylesheet" href="css/sdrf.css">
<script src="javascript/js/sdrf.js"></script>

<body onload="SDRF_main();">
<h1 id="pagetitle" class="pagehead">SDRF Viewer and Comparison Tool</h1>

<div id="sdrf-status">Please add a file or import via PXID</div>

<br>
<span style="display:none;" id="sdrf_loadtitle">Loaded Files</span>
<span class="sdrf_tab">
  PXID import: 
  <input class="sdrf_input" placeholder="Enter a ProteomeXchange dataset ID" onkeydown="handleEnter(event)" size="30" id="input_pxid"/>
</span>
<span ondrop="dropFile(event)" ondragover="allowDrop(event)" ondragleave="stopDrop(event)" id="sdrf-filelist">
<span></span>
<span style="align-self:center;">!</span>
<span><br>Or Drag and Drop a SDRF file here<br><br></span>
<span></span>
<span></span>
<span></span>
</span>

<div id="sdrf-horizontal"></div>

<!--#include virtual="includes/footer.inc.php" -->
</body>
</html>
