var _sdrf_files = [];
var _master_titles = ["F"];
var _file_colors = ["#2ca02c","#1f77b4","#FF8C00", "#4B0082", "#d62728", "#008B8B", "#ff7f0e", "#e377c2", "#9467bd", "#8c564b", "#7f7f7f"];
var _nofilelist_html;

function SDRF_main() {
    const params = new URLSearchParams(window.location.search);
    _nofilelist_html = document.getElementById("sdrf-filelist").innerHTML;

    var mode = params.has('mode') ? params.get('mode') : null;
    if (params.has('pxid')) {
	SDRF_get_from_PXID(params.get('pxid'),mode);
    }
}


function SDRF_update_page_URL(pxid="none",mode=null) {
    document.title = "SDRF Viewer ["+pxid+"]";

    var urlqs = '';
    if (pxid != "none") {
	urlqs = "?pxid="+pxid;

	if (mode) {
	    document.title += " -- ["+mode+"]";
            urlqs += "&mode="+mode;
	}
    }

    history.replaceState({ pxid: pxid },document.title, "//"+ window.location.hostname + window.location.pathname + urlqs);
}


function SDRF_get_from_PXID(pxid,action=null) {
    var status_node = document.getElementById("sdrf-status");
    status_node.innerHTML = '';

    window.scrollTo(0, 0);
    var span = document.createElement("h3");
    span.append("Loading");
    status_node.append(span);

    var ndots = 1;
    const dotInterval = setInterval(() => {
	span.textContent += '.';
	if (ndots++ % 10 == 0)
	    span.textContent += ' ';
    }, 100);

    //var apiurl = '/api/proxi/v0.1/datasets/' + pxid + '?src=SDRFUI&resultType=full';
    var apiurl = '/api/proxi/v0.1/datasets/' + pxid + '?src=SDRFUI&resultType=extended';  // keep this?
    fetch(apiurl)
        .then(response => {
            span.innerHTML = 'Processing';
            try   { return response.json(); }
            catch { throw new Error('Unable to fetch item data '+apiurl); }
        })
        .then(data => {
	    clearInterval(dotInterval);
	    var comma = 'Loaded: ';
            if (data.status && data.status == 'ERROR') {
                if (["DatasetDereleased", "DatasetNotYetReleased"].includes(data.error_code)) {
		    status_node.className = 'warn';
                    status_node.innerHTML = "This dataset is not available";
		}
                else
                    throw new Error('['+data.error_code+'] '+data.description);
            }
            else {
		status_node.innerHTML = '';
		status_node.className = 'ok';
		for (var sdrfsrc of ['curated', 'repository', 'agentic']) {
		    if (data['sdrf_metadata']['sdrf_source'][sdrfsrc]['sdrf_data']) {
			var sdrf_item = data['sdrf_metadata']['sdrf_source'][sdrfsrc]['sdrf_data'];
			SDRF_ingest(sdrf_item.titles,sdrf_item.rows,pxid+" ["+sdrfsrc+"]");
			status_node.append(comma+pxid+" ["+sdrfsrc+"]");
			comma = ', ';
		    }
		}
	    }

	    if (comma == 'Loaded: ') {  // i.e. none were loaded
		status_node.className = 'warn';
		status_node.innerHTML = 'No SDRF data found in record for PXID='+pxid;
	    }
	    else {
		document.getElementById("input_pxid").value = '';
		document.getElementById("sdrf_loadtitle").style.display = "";
		SDRF_show_filelist();

		if (action == "compare") {
		    if (_sdrf_files.length == 1) {
			SDRF_view_file(0,false);
			document.getElementById('sdrf-status').className = 'warn';
			document.getElementById('sdrf-status').innerHTML = "Comparison not possible: only one SDRF file found in dataset";
			SDRF_update_page_URL(pxid);
		    }
		    else {
			_sdrf_files.forEach((sdrf_item, i) => {
			    SDRF_view_file(i,i!=0);
			});
			SDRF_update_page_URL(pxid,action);
		    }
		}
		else
		    SDRF_update_page_URL(pxid);

	    }
        })
        .catch(error => {
	    clearInterval(dotInterval);
            document.title = "ERROR loading PX dataset: " + pxid;
	    status_node.innerHTML = '';
	    status_node.className = 'error';
            var h3 = document.createElement("h3");
            h3.append(error);
            status_node.append(h3);
            console.error(error);
        });

}


function SDRF_dropped(file,name=null) {
    var rows = [];
    file.trim().split(/\r\n|\n/).forEach((line) => {
	rows.push(line.split('\t'));
    });

    SDRF_ingest(rows[0],rows.slice(1),name);
    SDRF_show_filelist();
}


function SDRF_ingest(titles,rowdata,name=null) {
    if (!name)
	name = "SDRF File "+_sdrf_files.length;

    var sdrf_item = {"_name": name,
		     "_label":'', //_sdrf_files.length,
		     "_color":_file_colors[_sdrf_files.length],
		     "titles":titles,
		     "rows":rowdata
		    };

    _sdrf_files.push(sdrf_item);
}


function SDRF_remove_file(idx) {
    _sdrf_files.splice(idx,1);

    document.getElementById('sdrf-horizontal').innerHTML = '';
    document.getElementById('sdrf-status').className = 'warn';

    if (_sdrf_files.length == 0) {
	document.getElementById('sdrf-status').innerHTML = "All SDRF files removed!";
	document.getElementById('sdrf-filelist').innerHTML = _nofilelist_html;
        document.getElementById("sdrf_loadtitle").style.display = "none";
	SDRF_update_page_URL();
    }
    else {
	document.getElementById('sdrf-status').innerHTML = "SDRF file removed";
	SDRF_show_filelist();
    }
}


function SDRF_show_filelist() {
    var ele = document.getElementById('sdrf-filelist');
    ele.innerHTML = '';

    _sdrf_files.forEach((sdrf_item, index) => {
	var span = document.createElement("a");
	span.title = 'remove file';
	span.className = '';
	span.onclick = function() { SDRF_remove_file(index); };
	span.append("\u2A09");
	ele.append(span);

	span = document.createElement("span");
	span.title = 'file label';
	//span.style.background = sdrf_item._color;
	span.style.background = _file_colors[index];
	span.append(sdrf_item._label);
	ele.append(span);

	span = document.createElement("span");
	// span.title = 'file title (click to change)';
	span.append(sdrf_item._name);
	ele.append(span);

	span = document.createElement("span");
	span.className = 'infotext';
	span.append(sdrf_item.rows.length+" rows");
	ele.append(span);

	span = document.createElement("a");
	span.className = 'filtertag';
	span.style.padding = '0px 20px';
	span.onclick = function() { SDRF_view_file(index,false); };
	span.append(' view ');
	span.title = 'view full SDRF data table';
	ele.append(span);

	span = document.createElement("a");
	span.className = 'buttontag';
	span.style.padding = '0px 20px';
	span.onclick = function() { SDRF_view_file(index,true); };
	span.append(' compare ');
	span.title = 'compare data in this SDRF file against existing table below';
	ele.append(span);

	span = document.createElement("a");
	span.className = 'filtertag';
	span.style.background = '#ccc';
	span.style.padding = '0px 20px';
	span.onclick = function() { SDRF_show_summary(index); };
	span.append(' summary ');
	span.title = 'summarize values in this SDRF file by column';
	ele.append(span);
    });
}



function SDRF_show_summary(idx,mode=null) {
    if (mode)
	pc_setSetting("DataSummaryMode",mode);
    else
	mode = pc_getSetting("DataSummaryMode") || 'Index Cards';

    var status_node = document.getElementById("sdrf-status");
    status_node.innerHTML = '';
    status_node.append("Viewing data summary for file: "+_sdrf_files[idx]._name);
    status_node.className = '';

    var div = document.getElementById('sdrf-horizontal');
    div.style.height = '';
    div.innerHTML = '';

    var span = document.createElement('span');
    span.style.position = 'absolute';
    span.style.padding = '10px 0px';
    span.style.borderBottom = '2px dashed #999';
    span.style.width = '100%';
    div.append(span);

    var link = document.createElement('strong');
    link.append("View: ");
    link.style.marginLeft = '20px';
    span.append(link);

    var sep = '';
    ['Index Cards','Compressed','Single Row'].forEach((m) => {
	if (m==mode)
            link = document.createElement('strong');
	else {
            link = document.createElement('a');
	    link.onclick = function() { SDRF_show_summary(idx,m); };
	}
	link.append(m);
	span.append(sep);
	span.append(link);
	sep = " | ";
    });
    div.append(document.createElement("br"));
    div.append(document.createElement("br"));
    div.append(document.createElement("br"));

    if (mode=='Index Cards')
	SDRF_summary_cards(div,idx,false);
    else if (mode=='Compressed')
	SDRF_summary_cards(div,idx,true);
    else
	SDRF_summary_row(div,idx);

}


function SDRF_summary_cards(where,idx,collapse=false) {
    _sdrf_files[idx].titles.forEach((head, i) => {
        var box = document.createElement('span');
	box.className = 'sdrf_minibox';
	if (collapse)
	    box.style.maxHeight = 'fit-content';

        var header = document.createElement('div');
	header.className = 'head';
	header.append(head);
	box.append(header);

        box.append(SDRF_field_census_table(idx,i,false));
	where.append(box);
    });

}


function SDRF_summary_row(where,idx) {
    var table = document.createElement("table");
    table.id = 'sdrf-table';
    table.style.background = '#ddd';
    table.style.borderCollapse = "collapse";
    table.style.width = '100%';

    var tr = document.createElement("tr");
    tr.className = 'stickyrow';
    for (var head of _sdrf_files[idx].titles) {
        var td = document.createElement('th');
        //td.style.top = div.scrollHeight + 'px';
        td.append(head.replace('[',' ['));
        tr.append(td);
    }
    table.append(tr);

    tr = document.createElement("tr");

    _sdrf_files[idx].titles.forEach((head, i) => {
        var td = document.createElement('td');
        td.style.whiteSpace = 'nowrap';
	td.style.verticalAlign = "top";

	td.append(SDRF_field_census_table(idx,i,true));
	tr.append(td);
    });

    table.append(tr);

    //where.style.height = '60vh'; //where.style.minHeight;
    //where.style.height = window.getComputedStyle(where,null).getPropertyValue("min-height");
    where.append(table);
}


function SDRF_field_census_table(fidx,column,singlerow=false) {
    var values = {};
    for (var row of _sdrf_files[fidx].rows) {
        var val = row[column];
        if (!values[val])
            values[val] = {"count":0};
        values[val].count++;
    }

    // flag potential issues
    // count the counts
    var counts = {};
    var total = 0;
    for (var val in values) {
        if (!counts[values[val].count])
            counts[values[val].count] = 0;
        counts[values[val].count]++;
        total += values[val].count;
    }

    // bad repeats or bad singles?
    if (counts[1] / total > 0.4) {
	for (var val in values)
            if (values[val].count > 1)
		values[val].flag = 'bad duplicate?';
    }
    else if (counts[1] / total < 0.2) {
	for (var val in values)
            if (values[val].count == 1)
		values[val].flag = 'bad value?';
    }

    // missing numeric gaps?
    var brackets = findMissingGaps(Object.keys(values));
    if (brackets.length > 0) {
        for (var val in values)
            if (brackets.includes(val))
                values[val].flag = 'numeric sequence gap?';
    }


    var table = document.createElement("table");
    table.className = 'dataset-summary';
    table.style.background = '#fff';
    table.style.width = '100%';

    // sorts alpha and numerically:
    for (var val of Object.keys(values).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))) {
	if (val.trim().length < 1)
            values[val].flag = 'empty value';
	else if (val != val.trim())
            values[val].flag = 'extraneous leading/trailing spaces?';

        var tr = document.createElement("tr");
        if (values[val].flag) {
	    tr.className = 'dataset-currentrev';
	    tr.title = values[val].flag;
	}

        var td = document.createElement('td');
	if (singlerow)
            td.append(val);
	else
            td.innerHTML = val.replaceAll(';',';<wbr>').replaceAll('/','/<wbr>').replaceAll('_','_<wbr>');
        tr.append(td);

        td = document.createElement('td');
        td.style.fontWeight = 'bold';
        td.style.textAlign = 'right';
        if (values[val].count > 1)
            td.append("x"+values[val].count);
        tr.append(td);
        table.append(tr);
    }

    return table;
}


function SDRF_view_file(idx,compare=false) {
    var status_node = document.getElementById("sdrf-status");
    status_node.innerHTML = '';

    var div = document.getElementById('sdrf-horizontal');

    var table;
    if (compare && document.getElementById('sdrf-table')) {
	table = document.getElementById('sdrf-table');
	table.remove(); // alter in-memory, then reattach
    }
    else {
	compare=false;
	_master_titles = ["F"];
	div.innerHTML = '';
	table = document.createElement("table");
	table.id = 'sdrf-table';
	table.className = 'dataset-summary';
	table.style.width = '100%';

	var tr = document.createElement("tr");
	tr.className = 'stickyrow';
	table.append(tr);
    }

    SDRF_merge_titles(_sdrf_files[idx].titles);

    if (_master_titles.length > table.rows[0].cells.length) {
	table.rows[0].innerHTML = '';

	for (var head of _master_titles) {
            var td = document.createElement('th');
            //td.style.top = div.scrollHeight + 'px';
            td.append(head.replace('[',' ['));
	    table.rows[0].append(td);
	}
    }

    var datafile = _sdrf_files[idx].titles.indexOf("comment[data file]");
    // multichannel?
    var chlabel = _sdrf_files[idx].titles.indexOf("comment[label]");
    if (chlabel >= 0) {
	const uniques = new Set();
	_sdrf_files[idx].rows.forEach((row) => {
            uniques.add(row[chlabel]);
	});
        if (uniques.size == 1)
	    chlabel = -1;
    }

    for (var row of _sdrf_files[idx].rows) {
	let rowkey = datafile < 0 ? row[0] : row[datafile].substring(0, row[datafile].lastIndexOf('.')) || row[datafile];
	if (chlabel >= 0)
	    rowkey += row[chlabel];

        tr = document.createElement("tr");
	tr.dataset.key = rowkey;

	_master_titles.forEach((t,i) => {
            var td = document.createElement('td');
	    td.className = 'dataset-currentrev';
            td.style.whiteSpace = 'nowrap';
            tr.append(td);
	});

	var row_insert = false;
	comparing: if (compare) {
	    for (var trow of Array.from(table.rows)) {
		if (row_insert && trow.dataset.key != rowkey) {
		    trow.before(tr);
		    tr.style.borderBottom = '2px solid #666';
		    break comparing;
		}
		else if (trow.dataset.key == rowkey) {
		    trow.style.borderBottom = 'initial';
		    row_insert = true;
		}
	    }
            if (row_insert) { // found at end...
                tr.style.borderBottom = '2px solid #666';
                trow.after(tr);
	    }
	}

	if (!row_insert)
            table.append(tr);

	_sdrf_files[idx].titles.forEach((head, i) => {
	    if (tr.cells[_master_titles.indexOf(head)].classList.contains('dataset-currentrev'))
		tr.cells[_master_titles.indexOf(head)].classList.remove('dataset-currentrev');
	    else
		tr.cells[_master_titles.indexOf(head)].append('\u{1F536}'); // or: // 1F537 // 25B2
	    tr.cells[_master_titles.indexOf(head)].append(row[i]);
        });
	tr.cells[0].append(_sdrf_files[idx]._label);
	tr.cells[0].className = 'stickyrowlabel';
	//tr.cells[0].style.background = _sdrf_files[idx]._color;
	tr.cells[0].style.background = _file_colors[idx];
    }

    const uniques = new Set();
    for (var trow of Array.from(table.rows)) {
	uniques.add(trow.dataset.key);
	let d = _master_titles.length - trow.cells.length;
	for (var i=0; i<d; i++) {
	    var td = document.createElement('td');
	    td.className = 'dataset-currentrev';
	    td.style.whiteSpace = 'nowrap';
	    trow.append(td);
	}
    }

    div.append(table); // insert here for perf (?)

    if (!compare) {
	status_node.append("Viewing file: "+_sdrf_files[idx]._name);
        status_node.className = '';
	return;
    }

    var comparison_report = {"Mismatched cells":0,"Missing rows":0,"Duplicated rows":0};
    for (const val of uniques) {
	const related_trs = document.querySelectorAll('[data-key="'+val+'"]');
	if (related_trs.length == 1) {
	    related_trs[0].cells[1].classList.add('current');
	    related_trs[0].cells[1].title = 'No matching row to compare!!';
	    comparison_report["Missing rows"]++;
	    continue;
	}

        _master_titles.forEach((h,i) => {
	    const all_values = new Set();
	    for (var trow of related_trs) {
		if (h == "F")
		    all_values.add(trow.cells[i].style.backgroundColor); // meh
		else
		    all_values.add(trow.cells[i].textContent);
	    }

	    if (all_values.size > 1 && h != "F") {
		comparison_report["Mismatched cells"]++;
		for (var trow of related_trs)
		    trow.cells[i].classList.add('highlight');
	    }
            else if (all_values.size == 1 && h == "F") {
                comparison_report["Duplicated rows"]++;
                for (var trow of related_trs) {
                    trow.cells[i].style.color = 'white';
		    trow.cells[i].append(" **");
		    trow.cells[i].title ="Duplicated value for --data file--";
		}
            }

	});
    }

    status_node.innerHTML = '';
    status_node.className = '';

    var span = document.createElement("span");
    span.style.fontSize = 'x-large';
    span.append("Comparison Report");
    if (chlabel >= 0)
	span.append(" (multichannel mode)");
    span.append(":");
    status_node.append(span);

    var baddies = 0;
    for (var thing in comparison_report) {
	span = document.createElement("span");
	span.className = 'buttonfake';
	span.style.marginLeft = '10px';
	span.style.boxShadow = window.getComputedStyle(status_node).boxShadow + ' inset';
	span.append(thing+": "+comparison_report[thing]);
	baddies += comparison_report[thing];
	status_node.append(span);
    }
    if (baddies ==0) {
        span = document.createElement("span");
        span.className = 'buttonfake';
        span.style.marginLeft = '20px';
        span.style.fontWeight = 'bold';
        span.style.color = '#666';
        span.style.borderColor = '#666';
        span.append("No apparent discrepancies to report!");
        status_node.append(span);
    }

}

function SDRF_merge_titles(file_titles) {
    // TODO? :: dedup...?

    for (var head of file_titles) {
	if (!_master_titles.includes(head))
	    _master_titles.push(head);
    }
}


// thanks, Gemini...
function findMissingGaps(names) {
    const groups = {};
    names.forEach(name => {
	// Lazy, then greedy match // ToDo: account for suffix?
	const match = name.match(/(.*?)(\d+)$/);
	if (match) {
	    const prefix = match[1] || "***NO_PREFIX***";
	    const num = parseInt(match[2], 10);

	    if (!groups[prefix]) {
		groups[prefix] = [];
	    }
	    groups[prefix].push(num);
	}
    });

    const missingGaps = [];
    for (const prefix in groups) {
	const nums = groups[prefix].sort((a, b) => a - b);

	const min = nums[0];
	const max = nums[nums.length - 1];
	const numSet = new Set(nums);

	for (let i = min; i <= max; i++) {
	    if (!numSet.has(i)) {
		// return bracketted values, as we'll be highlighting those
		var pre = prefix == "***NO_PREFIX***" ? "":prefix;

		if (names.includes(pre+(i-1)))
		    missingGaps.push(pre+(i-1));
		else
		    missingGaps.push(pre+'0'+(i-1));

                if (names.includes(pre+(i+1)))
                    missingGaps.push(pre+(i+1));
                else
                    missingGaps.push(pre+'0'+(i+1));
	    }
	}
    }

    return missingGaps;
}


// utils
function handleEnter(event) {
    if (event.key === "Enter") {
	var pxid = document.getElementById("input_pxid").value.trim();
        document.getElementById("input_pxid").value = pxid;
	if (pxid)
	    SDRF_get_from_PXID(pxid);
    }
}

function allowDrop(event) {
    event.preventDefault();
    document.getElementById("sdrf-filelist").classList.add("drophere");
}
function stopDrop(event) {
    event.preventDefault();
    document.getElementById("sdrf-filelist").classList.remove("drophere");
}
function dropFile(event) {
    stopDrop(event);

    if (!event.dataTransfer.files)
        return false;

    var file = event.dataTransfer.files[0];
    reader = new FileReader();
    reader.onload = function(ev) {
	SDRF_dropped(ev.target.result,file.name);
        document.getElementById("sdrf-status").className = 'ok';
	document.getElementById("sdrf-status").innerHTML = "Loaded dropped file";
	document.getElementById("sdrf_loadtitle").style.display = "";
    };
    reader.readAsText(file);
}
