<template>
    <h4>Known issues:</h4>
    <ul>
        <li><b><i>The timestamp of a test shown is not the precise time at which the test ran</i></b>. Instead, a test has the <i>timestamp of when the Reframe run executing the test started</i>. This is a consequence of lack of detail in the Reframe output, and the data importing process.</li>
        <li>On <code>https://dashboards[-dev].hpcv.surf.nl</code> the state URL is not working correctly yet (<a href="https://git.ia.surf.nl/hpcv-services/containers/hpc-dashboards-frontend/-/work_items/232">#232</a>)</li>
        <li>The <code>Copy state URL</code> button does not capture the plot zoom state (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/11">#11</a>). See <a href="#url-parameters">below</a> for a description of the URL parameter that are supported.</li>
        <li>See <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/?label_name%5B%5D=reframe">here</a> for the full issue list (internal SURF gitlab)</li>
    </ul>
    <h4 style="text-align: center">Changelog</h4>
    <b>Updates 2 August - 10 November 2026 (unreleased)</b>
    <ul>
        <li>Refactor the way test results are displayed, including better handling of successful tests that had a missing or null result. Only successful tests that produced a non-null value are now shown as dot markers, all other records are shown with an appropriate marker.</li>
        <li>When one or more URL parameters/filters are set, but there is no option to filter on the production software stack, do not activate the production stack filter (<a href="https://git.ia.surf.nl/hpcv-services/containers/hpc-dashboards-frontend/-/work_items/259">#259</a>). In the previous situation this lead to the state captured in the URL not reproducing the actual plot, as the production filter was activated in all cases.</li>
        <li>Show the performance variables and test parameters of the selected record in sorted order</li>
        <li>In the selected record panel show the test parameters column before the performance variables</li>
        <li>Added a bit of background color to the filtering multi-select drop-downs, to make the selection list stand out more</li>
        <li>Trimmed empty space from the hover tooltip</li>
        <li>Make some of the descriptions in the record statistics a bit more explicit, to avoid confusion (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/256">#256</a>)</li>
        <li>Fix an issue where the continuous color scale shows fewer value labels than optimal (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/255">#255</a>)</li>
    </ul>
    <b>Updates 3-21 August 2026 (release 0.3.1)</b>
    <ul>
        <li>Allow multiple filter values to be selected, a long-standing feature request (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/71">#71</a>). Using the filtering drop-downs allows selecting multiple options (including searching for options by matching a type substring). Currently selected filter values are displayed in the drop-down boxes, and can easily be removed by clicking on the <code>x</code>.  When no filter values are selected no filtering is done on that parameter (i.e. all records included). When one or more values are selected for a parameter, records match in a logical OR fashion. Matching of different parameter filters together is still logical AND, this hasn't changed.</li>
        <li>Change the start/end date selection boxes, so they use a locale-independent dd-mm-yyyy format (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/207">#207</a>). Previously, the selection boxes would use a format that was dependent on the user's locale setting (e.g. mm/dd/yyyy), which could lead to textual inconsistencies, such as between the selection and the labels used in the plot. The dd-mm-yyyy format is now used consistently in the UI. We might want to revisit this later to switch back to dynamically use the user's locale settings consistently, but for now this is an improvement in the UI.</li>
        <li>Slightly change the way filters are encoded in a state URL, the format is now <code>f:param=value1,value2</code>. Redid the URL parsing to better handle encoding/decoding parameter values.</li>
        <li>Improve the record statistics shown in the top-left. Added more detail on record counts before and after filtering. Exceptional situations (such as having no records with success result) should now be clearly labeled, including any impact on the plot (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/217">#217</a>)</li>
        <li>Improve date handling in URLs. If start/end/last are included in a URL then they are used to set up the date range (including allowing empty start/end to leave them unspecified). If there are some parameters in the URL, but not start/end/last, then no date range is filtered. Otherwise (URL without parameters), a default of last 30 days is used. Don't include filters in the state URL for parameters that only have a single value. (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/240">#240</a>)</li>
        <li>Slightly change the behaviour of default date range selection when setting study. Now, when a specific study (other than <code>*</code>) is chosen the date range is cleared. This is to avoid not getting any results, as the default date range set most likely does not overlap with the time period of the study, which led to confusing empty plots. When switching to include all studies (<code>*</code>) the date range is set to last 30 days. Note that after selecting a study the date range can still be tweaked.</li>
        <li>Better handle tests with result <code>&lt;unknown&gt;</code>, mark them as <code>?</code> in the plot instead of failed (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/242">#242</a>)</li>
        <li>The plot title now also shows the actual date range of the records retrieved based on the user's query settings, as the retrieved range might be quite a smaller subset than the queried range. The title still shows the date query settings, as before (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/220">#220</a>)</li>
        <li>Added line grouping (<code>G</code> buttons), selected record, and Y percentage mode to the state URL (partially fixes <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/11">#11</a>)</li>
        <li>Added <code>Copy test name</code> button to copy the current <code>group-test</code> name to the clipboard (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/228">#228</a>)</li>
        <li>Improve the color scheme for non-SURF (i.e. EESSI) use (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/229">#229</a>). Also adds more colors, so cases with many categories should reuse fewer colors.</li>
        <li>When switching to a continuous rainbow color scale, show the color legend as a continuous bar instead of many individual blocks (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/206">#206</a>)</li>
        <li>Slightly decrease the vertical spacing between color/shape legend entries (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/231">#231</a>), to allow extreme cases to still fit on the plot</li>
        <li>Slightly increase the space for Y-axes labels on the left (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/230">#230</a>)</li>
        <li>Clear the log messages in the Messages tab when switching tests (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/227">#227</a>)</li>
        <li>Add a warning in case all records left after filtering failed, as this might cause the plot to misbehave (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/236">#236</a>)</li>
        <li>Fix Messages pane no longer scrolling to any warning message automatically (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/244">#244</a>)</li>
        <li>Don't allow the zoom bar handles to cross (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/215">#215</a>)</li>
        <li>Fix incorrect time range and zoom bar after switching X value, when all datapoints have the same timestamp (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/216">#216</a>)</li>
        <li>Fix filtering on <code>&lt;missing&gt;</code> when testing against an integer parameter (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/235">#235</a>)</li>
        <li>Fix redraw of selection marker immediately after clicking on a data point (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/213">#213</a>)</li>
        <li>Fix overflowing parameter count label by removing the parentheses around the labels and switching to "...K" when having > 1000 values. (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/241">#241</a>)</li>
        <li>Fix X ticks overlapping in cases where a window resize reduced the plot width quite a bit (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/214">#214</a>)</li>
        <li>Fixed several bugs due to type mismatching (int vs string) in handling parameter values</li>
        <li>Fix the Help tab not being switched to when a help icon was selected, but a different tab was currently active</li>
        <li>Describe all the URL parameters supported, see <a href="#url-parameters">below</a>. (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/245">#245</a>)</li>
    </ul>
    <b>Updates 12 December 2025</b>
    <ul>
        <li>Added handling of "skip" and "abort" results (we already special-cased "skipped" and "aborted") (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/223">#223</a>)</li>
    </ul>
    <b>Updates 30 September - 15 October 2025</b>
    <ul>
        <li>Fetch data for the last 30 days only, by default (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/199">#199</a>)</li>
        <li>Changed the time period buttons to show days (as that was what they specified), and fix off-by-one error in the period computed </li>
        <li>Show basic usage instructions below the plot, to help users (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/198">#198</a>). The per-area help now displays below the plot as well.</li>
        <li>Re-introduced handles on the zoom bars (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/175">#175</a>)</li>
        <li>Show skipped and aborted test results with a dedicated symbol, instead of the generic X. (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/205">#205</a>)</li>
        <li>Show testcase hash, if it is available (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/211">#211</a>)</li>
        <li>Improve display of really long parameter and variable names (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/176">#176</a>)</li>
        <li>Subsample X category ticks when there's many (> 25) categories. Massively improves performance and X tick readability in this case (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/212">#212</a>)</li>
        <li>Added <code>G</code> buttons to the right of parameter value drop-down boxes. These can be used to control the inclusion of parameters for line grouping. Normally, lines are created by grouping together data points that have the same values for all parameters, followed by sorting the data points in each group by timestamp, and drawing the lines. Sometimes, you might want to ignore certain parameters in this grouping. For example, to ignore the "maint" value for line grouping toggle the <code>G</code> button to the off (grey) position. (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/113">#113</a>)</li>
        <li>When X != timestamp the plot only shows successful tests, as there's no easy way to show failed/skipped ones (no Y value). However, the legend sometimes listed values that only occurred for failed/skipped tests, which was confusing. This is now fixed by basing the legend only on the data points shown. (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/174">#174</a>)</li>
        <li>Initial support setting the dashboard state from the URL. The new <code>Copy state URL</code> button turns (most of) the current dashboard controls state into a URL, that is copied to the clipboard. This URL can then later be used to load back the current state. <b>Note that not all state elements are captured yet, but many useful elements are.</b> (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/11">#11</a>)</li>
        <li>Reworked the about page a bit, to make it available in the EESSI deployment of the dashboard as well.</li>
        <li>Fix black lines when having lots of categories (and the rainbow color scale is used) (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/179">#179</a>)</li>
        <li>Fix rotated X labels still getting clipped sometimes (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/173">#173</a>)</li>
        <li>Fix too many X ticks in certain situations, leading to overlap of the tick labels. (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/197">#197</a>)</li>
        <li>Don't draw the selection outline when the selected record isn't visible. This can happen when selecting a record and then filtering down to a subset that doesn't contain the selected record. (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/169">#169</a>)</li>
    </ul>
    <b>Updates 6-9 June 2025</b>
    <ul>
        <li>Improve sorting of integer parameters, by taking advantage of the type information provided by the API</li>
        <li>Scale density plot groups by the number of points in the group. This avoids groups with few points from being too widely spread (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/161">#161</a>)</li>
        <li>Attempt to improve the display of very long variable and parameter names in the tooltip and selection details (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/176">#176</a>)</li>
    </ul>
    <b>Updates 13 May 2025</b>
    <ul>
        <li>Fix the corner case where the chosen Y value range has minimum==maximum (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/172">#172</a>). In that case slightly widen the Y range around the value.</li>
        <li>Fix <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/171">#171</a>, HTML entities shown for <code>&lt;missing&gt;</code> value.</li>
        <li> Fix <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/170">#170</a>, add scrollbar to selection details panel when needed</li>
    </ul>
    <b>Updates 5 May 2025</b>
    <ul>
        <li>Restore the help icon in the plot area</li>
    </ul>
    <b>Updates 24-29 April 2025</b>
    <ul>
        <li>Reworked the beeswarm plot (used when X != <code>Time</code>) to use proper kernel density estimation, and now is close to a <a href="https://en.wikipedia.org/wiki/Sina_plot">sina plot</a>. This is much faster to compute, especially for large numbers of data points, allowing for better interaction. It also now allows zooming the plot. The previous beeswarm plot tried to do the impossible by keeping a fixed separation between plotted points, which doesn't work when there's not enough space (which happened easily) and did not really show a correct density contour. The new kde-based plot randomizes X position of data points, based on the estimated density, showing both the density contour as well as the underlying points. This fixes a number of long-standing issues related to beeswarm plot performance (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/30">#30</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/43">#43</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/87">#87</a>).</li>
        <li>Fixed some window resize issues with the beeswarm plot</li>
        <li>Improved sorting for the EESSI <code>scale</code> parameter. The value is essentially a free-format label, but has a number of specific forms (e.g. <code>2_cores</code>, <code>1_2_nodes</code>, etc). The sorting now makes more sense, compared to the previous alphabetical sorting. Fixes <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/106">#106</a>.</li>
        <li>Fix values shown in filter drop-downs sometimes not actually being present in the records for the currently Y variable (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/160">#160</a>).</li>
        <li>Fix incorrect line color in case software stack is set to production and coloring by software stack (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/163">#163</a>).</li>
        <li>Fix <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/156">#156</a>, compute the actual Y extent being line-plotted instead of overall Y extent, as the latter might include the Y=0 log-scale sentinel value which might not get actually plotted. This avoids lots of empty space at the bottom of the plot in case the current records for chosen Y variable contains one or more failed tests, but the current filtered subset of that does not (or all failed tests connect to non-failed ones).</li>
    </ul>
    <b>Updates 4-7 April 2025</b>
    <ul>
        <li>Re-introduce a way to handle lots of long X labels. But instead of staggering them rotate them when needed (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/149">#149</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/105">#105</a>).</li>
        <li>Set right margin size (which holds the legends) based only on the current color and shape parameters, not the overall possible values that can appear for them. The latter would reserve a lot of space, that would only be used for certain color/shape mappings. Now the right margin is sized as needed, but this does change the plot width based on the current shape/color selection.</li>
        <li>Harden the ES proxy against injection attacks, by verifying query parameters (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/152">#152</a>). (EESSI dashboard only)</li>
    </ul>
    <b>Updates 31 March - 2 April 2025</b>
    <ul>
        <li>Clicking the currently highlighted record now <i>selects</i> that record. This will show a red square around the record marker, plus show the record's details below the plot. The git link to the test code (if available) is now shown in the details area. Keeping a record selected allows for better comparison between two records.</li>
        <li>Added a percentage mode (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/147">#147</a>), which can be activated with the <code>%</code> button when a record has been selected (and the plot is not in log-scale mode). This changes the Y ticks and grid to show percentage values relative to the selected record, allowing for easy comparison.</li>
        <li>Show both local and UTC timestamps for records.</li>
        <li>The ElasticSearch query used for gathering overall group and test statistics was returning approximate values. (EESSI dashboard only)</li>
        <li>Sorting order in drop-downs was inconsistent with legend order (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/148">#148</a>). This was mostly an issue for the EESSI system names. Now all relevant lists use a comparison of lowercase values.</li>
    </ul>
    <b>Updates 3-18 March 2025</b>
    <ul>
        <li>Rewrote the Reframe plot to be based on HTML Canvas instead of D3+SVG. This allows for cleaner code, higher draw performance (some of the
            current datasets were already slow to display and interact with) and a better basis for future improvements. This, together with refactoring and rewriting a lot of code, also solved a lot of long-standing draw and interaction issues that were hard to solve in the D3-based plot (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/20">#20</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/57">#57</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/120">#120</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/110">#110</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/128">#128</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/64">#64</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/51">#51</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/26">#26</a> (partial), <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/115">#115</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/133">#133</a>). Most notably, plot scaling was not working well at all, but should now respond much better to window resizes and browser zoom.</li>
        <li>Due to the previous point some things are slightly different than they used to:</li>
        <ul>
            <li>Within the graph the mouse wheel can be used to zoom along X direction, with shift+mousewheel for zooming Y.</li>
            <li>Within the graph mouse right-button drag can be used to translate the zoomed graph in X and Y</li>
            <li>The X/Y zoom bars work a bit different: when zooming in (using mousewheel/shift+mousewheel) the dark rectangle indicates the part of the X/Y range that is visible. Dragging the dark rectangle (mouse cursor hand) can be used to change the X/Y region displayed. Clicking left or right of the dark rectangle (mouse cursor plus sign) resets the zoom to the full range. The begin/end zoom handles are no longer available.</li>
            <li>The plot is a tiny bit less crisp, as SVG does a better job at anti-aliasing than canvas. Plus the canvas is rendered off-screen at a different (higher) resolution than it is displayed in, due to the way browser zoom is handled.</li>
            <li>The export to SVG image was removed, as we no longer use SVG. JPG and PNG export are still available.</li>
        </ul>
        <li>The ElasticSearch proxy was not querying all results when determining the parameter values occurring for a particular (group,test) pair, leading to inconsistent values listed in the filter drop-downs compared to what was shown in
        the color legend (EESSI dashboard only). This fixes <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/123">#123</a>. Also optimize the ES query a bit to only extract the values we need.</li>
        <li>The ElasticSearch proxy was sometimes hitting the maximum number of results per query (10,000), leading to truncated time series. Added pagination to some of the queries most likely to hit this to retrieve all results (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/140">#140</a>).</li>
        <li>When plotting in log-scale mode zero values cannot be directly represented, leading to missing points and lines. We now substitute a very small
            value (1e-3) for zero in log-scale plot mode, so the points will at least show up. The tooltip will still show the actual zero value in the record. This fixes <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/94">#94</a> and <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/121">#121</a>.</li>
        <li>Fix some plots showing "unitless" for Y, due to only using a single record (the first) to determine unit. It now also checks the last record.</li>
        <li>Don't default to software stack <code>production</code> when none of the retrieved records are from that software stack (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/108">#108</a> and <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/135">#135</a>).</li>
        <li>Show data retrieval time (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/138">#138</a>)</li>
        <li>Lots of other small fixes (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/127">#127</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/134">#134</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/34">#34</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/126">#126</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/145">#145</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/137">#137</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/144">#144</a>)</li>
    </ul>
    <b>Updates 25 January 2025</b>
    <ul>
        <li>Increase the number of available shapes to 10 (from 8)</li>
    </ul>
    <b>Updates 5-18 September 2024</b>
    <ul>
        <li>Make plot respond to window resize</li>
        <li>Fixed end date in range query not taking the full day into account (it was implicitly using 0:00 on the day, instead of 23:59:59.999)</li>
        <li>Brush update fix</li>
    </ul>
    <b>Updates 3-4 September 2024</b>
    <ul>
        <li>Include failed tests in the plots. These are shown with an <code>x</code> marker, connected with dotted lines to the markers of successful test results. Note that a test can fail for a variety of reasons, check the tooltip for more info. The Y value of a failed test marker is based on the previous/next successful test (as there is no actual Y value to use in case of test failure). In case there's only failed tests in a line these will be placed just above Y=0.</li>
        <li>Fix date range query not handling local to UTC time correctly in all cases (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/107">#107</a>).</li>
    </ul>
    <b>Updates 12-14 August 2024</b>
    <ul>
        <li>Added optional settings for specifying a minimum and maximum date (inclusive) on the records to fetch (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/4">#4</a>). Including buttons to quickly select the last 7/30/365 days of data up to today.</li>
        <li>Records are no longer automatically fetched, except when a <code>Test</code> entry is selected. In other cases the <code>Fetch records</code> button needs to be pressed, which will be automatically shown if any of the selection options is changed. This allows changing multiple selection options before fetching a new set of records.</li>
        <li>The status indicator is now moved to the bottom of the <i>Test selection</i> panel, and doubles as the <code>Fetch records button</code></li>
        <li>Keep each of the currently selected X/Y/color/shape values when switching to a new set of test records, if possible (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/41">#41</a>).</li>
        <li>Keep filter values (system, environment, software stack, parameters) as currently set, if possible, when switching to a new set of records (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/19">#19</a>)</li>
        <li>The plot is no longer cleared when changing study or group.</li>
        <li>Improve X axis ticks somewhat more, when showing only a few (or a single) days. Now, hours will be shown on the ticks in most cases.</li>
        <li>Fix incorrect subtitle when a parameter is filtering on missing values (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/103">#103</a>).</li>
        <li>Fix zoom bar and actual zoom region getting out-of-sync (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/78">#78</a>).</li>
    </ul>
    <b>Updates 5-9 August 2024</b>
    <ul>
        <li>Much better handling of records that miss one or more test parameters, including being able to filter on them, plus needed API additions (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/84">#84</a>)</li>
        <li>Improve log-scale plot somewhat, in that it now still shows points when the Y domain starts at 0 (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/94">#94</a>)</li>
        <li>Leave off counts from plotting drop-down box entries (e.g. <code>System (5)</code>). The same count is listed in the right-most column under Filtering and did not add much within the drop-down. This "fixes" the incorrect counts shown in the drop-down lists (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/36">#36</a>). The counts under Filtering are correct, as those drop-downs always list all values, even the ones that do not occur in the current filtered subset (i.e. the ones listed as <code>(value)</code>).</li>
        <li>In the tooltip flag the software stack value as production when it is. Clearly show empty string values as such.</li>
        <li>Some small performance improvements, due to no longer filtering the retrieved data more than needed</li>
        <li>Fixed broken color/shape when set to <code>(unspecified)</code></li>
        <li>Fixed git link to test code returned by the API (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/reframe-api/-/issues/21">reframe-api #21</a>)</li>
        <li>Fixed incorrect sort order for some integer parameters (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/91">#91</a>)</li>
        <li>Fixed one-bullet-too-many in subtitle, plus inconsistent way values where listed (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/93">#93</a>)</li>
        <li>Fixed X, color and shape settings not resetting correctly when loading a different set of data (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/31">#31</a>, <a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/80">#80</a>)</li>
        <li>Fixed missing X axis ticks when the time range becomes less than a full day (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/97">#97</a>)</li>
    </ul>
    <b>Updates 15-17 July 2024</b>
    <ul>
        <li>Corrected the group and test record counts shown in the dropdown menus (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/77">#77</a>)</li>
        <li>Improved ticks on the X axis, which sometimes showed way too many (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/45">#45</a>)</li>
        <li>Fixed color for gpu_a100 and gpu_h100 (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/76">#76</a>)</li>
        <li>Fixed incorrect lines when production=<code>*</code> (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/74">#74</a>)</li>
        <li>Fixed incorrect shape legend sorting when using an integer parameter (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/81">#81</a>)</li>
        <li>Fixed Y zooming when X != <code>timestamp</code> (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/82">#82</a>).</li>
        <li>When enabling the box-plot overlay, Y zooming is now disabled (as it doesn't make much sense).</li>
        <li>Fixed color/shape legend not showing a label for missing values (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/83">#83</a>).</li>
        <li>The tooltip incorrectly labeled timestamps as UTC, while they are in local time (as are the ticks on the X axis) (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/75">#75</a>)</li>
        <li>Added option to select study=<code>*</code>, to see all groups and tests over all studies (<a href="https://git.ia.surf.nl/visalisation/hpc-dashboards/hpc-dashboards-frontend/-/issues/79">#79</a>)</li>
        <li>When having to show more than 10 color categories switch to a rainbow color scale and
        distribute the categories evenly over the scale. This might cause some categories to have similar
        colors, but with so many categories there is only so much we can do (looking at you, CUSOLVER/DGETRF_A100 showing size...)</li>
        <li>Some queries in the backend API have been optimized a bit</li>
    </ul>
    <h4 id="url-parameters" style="text-align: center">URL parameters</h4>
    The <code>Copy state URL</code> button can be used to capture the current state of the dashboard into a URL. This can be used, for example, for:
    <ul>
        <li>Reproduction of a specific set of data points and their visualization for later analysis and/or for transfer to a different person</li>
        <li>Setting up the dashboard to a known begin state, which can then be tweaked further</li>
        <li>Recording strange behaviour or a bug for debugging purposes</li>
    </ul>
    A regular HTTP <a target="new" href="https://en.wikipedia.org/wiki/Query_string">query string</a> is used to capture the different state values, i.e. <code>https://&lt;base-url&gt;?param1=value&amp;param2=value&amp;...</code>.
    <p/>
    <p>Parameter values should be using proper escape sequences to avoid being mis-parsed. Parameters that take a list of values, such as filter settings, should use commas to separate the values.</p>
    <p><code>Timestamp</code>, <code>System</code>, <code>Environment</code> and <code>Software stack</code> from the UI are specified as <code>timestamp</code>, <code>system</code>, <code>environment</code> and <code>software_stack</code> respectively.</p>
    <p>Note that for parameters which allow specifying an empty value, such as <code>study=</code> or <code>start=</code>, this does <b>not</b> lead to setting a default value. It implies the parameter is not specified.</p>
    <p/>
    The <code>&lt;parameters&gt;</code> part of the URL supports the options shown in the table below. In most cases these directly mirror the settings that are available from the UI.
    <p/>
    <table class="table table-striped">
    <tbody>
        <tr>
            <th width="25%">Option</th>
            <th width="45%">Description</th>
            <th width="30%">Example(s)</th>
        </tr>
        <tr>
            <td><code>study=[&lt;string&gt;]</code></td>
            <td>Study to load</td>
            <td><code>study=maintenance-2026-01</code></td>
        </tr>
        <tr>
            <td><code>group=[&lt;string&gt;]</code></td>
            <td>Group to load (selected from current study, if available)</td>
            <td><code>group=GROMACS</code></td>
        </tr>
        <tr>
            <td><code>test=[&lt;string&gt;]</code></td>
            <td>Test to load (selected from current group, if available)</td>
            <td><code>test=default</code></td>
        </tr>
        <tr>
            <td><code>start=[&lt;yyyy-mm-dd&gt;]</code></td>
            <td>Start date of data retrieval range</td>
            <td><code>start=2026-01-01</code></td>
        </tr>
        <tr>
            <td><code>end=[&lt;yyyy-mm-dd&gt;]</code></td>
            <td>End date of data retrieval range</td>
            <td><code>end=2026-05-31</code></td>
        </tr>
        <tr>
            <td><code>last=&lt;integer&gt;</code></td>
            <td>Retrieve the last N days of data. If provided, overrides any <code>start</code> and <code>end</code> parameters</td>
            <td><code>last=30</code></td>
        </tr>
        <tr>
            <td><code>x=&lt;string&gt;</code></td>
            <td>Value to plot on the X axis.</td>
            <td><code>x=timestamp</code><br/><code>x=system</code><br/><code>x=size</code></td>
        </tr>
        <tr>
            <td><code>y=&lt;string&gt;</code></td>
            <td>Value to plot on the Y axis</td>
            <td><code>y=max_error</code><br/><code>y=time_total</code></td>
        </tr>
        <tr>
            <td><code>color=&lt;string&gt;</code></td>
            <td>Value to use for the color of data points</td>
            <td><code>color=latency</code></td>
        </tr>
        <tr>
            <td><code>shape=&lt;string&gt;</code></td>
            <td>Value to use for the shape of data points</td>
            <td><code>shape=software_stack</code></td>
        </tr>
        <tr>
            <td><code>logscale=true|false</code></td>
            <td>Whether to use logarithmic scale for the plot</td>
            <td><code>logscale=true</code></td>
        </tr>
        <tr>
            <td><code>nice=true|false</code></td>
            <td>Whether to use a nicely rounded Y range in the plot</td>
            <td><code>nice=false</code></td>
        </tr>
        <tr>
            <td><code>zero=true|false</code></td>
            <td>Whether to start the Y axis range at zero. Ignored when using logarithmic scale.</td>
            <td><code>zero=true</code></td>
        </tr>
        <tr>
            <td><code>boxplot=true|false</code></td>
            <td>Whether to show a boxplot showing min/q1/median/q3/max values for a group of data points, instead of the points themselves. Only used when X value is not <code>timestamp</code></td>
            <td><code>boxplot=true</code></td>
        </tr>
        <tr>
            <td><code>selected=&lt;string&gt;</code></td>
            <td>Record to select (by ID). If the record can not be found in the currently selected subset then this parameter is ignored.</td>
            <td><code>selected=14584387</code></td>
        </tr>
        <tr>
            <td><code>y_percentage_mode=true|false</code></td>
            <td>Show Y values as a percentage difference from the selected record. Only used when there is a selected record, and not using logarithmic scale.</td>
            <td><code>y_percentage_mode=true</code></td>
        </tr>
        <tr>
            <td><code>nogrouping=&lt;string&gt;,...</code></td>
            <td>Ignore the given value(s) for line grouping.</td>
            <td><code>nogrouping=module_name,stage</code></td>
        </tr>
        <tr>
            <td><code>f:&lt;parameter&gt;=&lt;string&gt;,...</code></td>
            <td>Enable filter the given parameter on one or more values.</td>
            <td><code>f:system=snellius%3Agpu_h100</code><br/><code>f:size=1024,8192</code></td>
        </tr>
    </tbody>
    </table>
</template>
