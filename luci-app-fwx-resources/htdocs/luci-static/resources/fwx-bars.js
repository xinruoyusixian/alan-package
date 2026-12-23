/* Shared styling for traffic and terminal charts (ECharts 4.x). */
window.FwxBars = (function() {
    'use strict';

    var dark = document.documentElement.dataset.darkmode === 'true';
    var upload = dark ? '#ffb363' : '#ed8936';
    var download = dark ? '#72adff' : '#3478eb';
    var palette = [download, upload, dark ? '#b098ff' : '#8962e8', dark ? '#55cce1' : '#16a7c5',
        '#ed718c', '#6097b9', '#d79bcd', '#d3ab43', '#6571cd', '#ee7662', '#7b94ae', '#c062a7'];
    var muted = dark ? '#adbed5' : '#607189';
    var line = dark ? 'rgba(179,201,231,.16)' : 'rgba(102,129,164,.16)';

    // Only round the last visible, non-zero segment in each stack.
    function roundedData(series, horizontal, selected) {
        var tops = new Map();
        var result = [];
        for (var i = series.length - 1; i >= 0; i--) {
            var item = series[i];
            if (item.silent || (selected && selected[item.name] === false)) {
                result[i] = {data: item.data};
                continue;
            }
            var key = item.stack || i;
            if (!tops.has(key)) tops.set(key, new Set());
            var covered = tops.get(key);
            var radius = horizontal ? [0, 3, 3, 0] : [4, 4, 0, 0];
            result[i] = {data: item.data.map(function(point, index) {
                var data = point != null && typeof point === 'object' ? point : {value: point};
                if (!(data.value > 0) || covered.has(index)) return point;
                covered.add(index);
                return Object.assign({}, data, {
                    itemStyle: Object.assign({}, data.itemStyle, {barBorderRadius: radius})
                });
            })};
        }
        return result;
    }

    function render(chart, option, horizontal) {
        var series = option.series;
        var category = horizontal ? option.yAxis : option.xAxis;
        var value = horizontal ? option.xAxis : option.yAxis;
        category.axisLine = {show: !horizontal, lineStyle: {color: line}};
        category.axisTick = {show: false};
        category.axisLabel = Object.assign({}, category.axisLabel, {color: muted, margin: 10});
        if (!horizontal) Object.assign(category.axisLabel, {interval: 'auto', rotate: 0, fontSize: 11});
        value.axisLine = value.axisTick = {show: false};
        value.nameTextStyle = {color: muted, fontSize: 11};
        value.axisLabel = Object.assign({}, value.axisLabel, {color: muted, fontSize: 11});
        value.splitLine = {lineStyle: {color: line, type: 'dashed'}};
        Object.assign(option.legend, {icon: 'roundRect', itemWidth: 14, itemHeight: 8, itemGap: 18});
        Object.assign(option.tooltip, {
            confine: true, padding: [8, 12], backgroundColor: dark ? '#202e43' : '#ffffff',
            borderColor: line, borderWidth: 1, textStyle: {color: dark ? '#edf4ff' : '#253349', fontSize: 12},
            axisPointer: {type: 'shadow', shadowStyle: {color: dark ? 'rgba(141,178,230,.09)' : 'rgba(52,120,235,.06)'}}
        });
        option.animationDuration = 400;
        option.animationDurationUpdate = 220;
        var data = roundedData(series, horizontal);
        option.series = series.map(function(item, i) {
            var size = horizontal ? {} : {barMaxWidth: 14, barCategoryGap: '50%'};
            return Object.assign({}, item, size, data[i]);
        });
        chart.setOption(option, true);
        chart.off('legendselectchanged');
        chart.on('legendselectchanged', function(event) {
            chart.setOption({series: roundedData(series, horizontal, event.selected)});
        });
    }

    return {
        upload: upload,
        download: download,
        color: function(index) { return palette[index % palette.length]; },
        render: render
    };
})();
