---
name: "PeakScan"
slug: "peakscan"
kind: "Scientific tool"
start: "2026-11-11"
stack: "Python"
tags: ["image processing", "peak finding", "spectroscopy", "evaluation"]
usage_points: 66.1
usage_uncovered:
  points: 19.6
  weeks: ["2026-11-09"]
  source: "estimate from session transcripts"
summary: "Reads a printed IR or UV-Vis spectrum from a scan, calibrates the axes, digitises the curve and labels the peaks, with accuracy measured on a sealed test set."
facts:
  - label: "Size"
    value: "~83k lines incl. tests"
  - label: "Last full run"
    value: "39,177 sheets; IR meets all its targets"
  - label: "Next"
    value: "IR functional-group assignment, NMR"
shots:
  - file: ../../assets/shots/peakscan/01-peaks-and-table.webp
    caption: "Peaks found and listed with their wavenumbers"
    alt: "The PeakScan window: an infrared spectrum with labelled peaks such as 1725 and 1280 wavenumbers, a calibration panel, and a table of peak positions and transmittance on the right."
  - file: ../../assets/shots/peakscan/02-saturated-peak-warning.webp
    caption: "PeakScan flags a peak whose tip is cut off flat"
    alt: "The PeakScan window with an amber warning box saying two peaks are saturated, and the peak table below it; the spectrum on the left has a pink threshold line at 50."
  - file: ../../assets/shots/peakscan/03-automatic-calibration.webp
    caption: "Automatic axis calibration on a noisy scan"
    alt: "A slightly skewed grey scan of a printed infrared spectrum with a blue frame fitted to its axes and green boxes marking the tick labels that agree; the side panel reports 13 of 13 labels agree."
  - file: ../../assets/shots/peakscan/04-calibration-overlay.webp
    caption: "Calibration overlay used to check the fit"
    alt: "A faint scanned infrared spectrum with a blue frame, orange tick marks, green boxes around the axis labels and a legend at the bottom left explaining the colours."
story:
  headline: "From a printed spectrum to labelled peaks."
  problem: "Labs have decades of spectra on paper and in PDFs. Reading peak positions off them by hand is slow, and easy to get wrong."
  highlights:
    - title: "Reads the scan"
      text: "Finds the plot frame and reads the axis labels from a photo, scan or PDF page, or loads JCAMP-DX and CSV directly."
    - title: "Calibrates, and checks itself"
      text: "Calibrates both axes and draws the fit over the scan. If an axis can't be read, it says so and asks, instead of guessing."
    - title: "Finds and labels peaks"
      text: "Set a threshold, get a table of peaks. Add a missed one with a click that snaps to the curve, or delete one."
    - title: "Accuracy you can quote"
      text: "Scored on a sealed test set the builder agents never see, over tens of thousands of generated sheets."
  flow:
    - step: "Scan"
      note: "photo, PDF or file"
    - step: "Calibrate"
      note: "both axes, checked"
    - step: "Trace"
      note: "the curve"
    - step: "Label"
      note: "peaks and table"
  numbers:
    - value: "~83k"
      label: "lines of Python, incl. tests"
    - value: "824"
      label: "commits"
    - value: "2,086"
      label: "public JCAMP files parsed"
    - value: "39,177"
      label: "sheets in the last full run"
  next: "IR functional-group assignment, UV-Vis calculations, then NMR."
order: 3
---
PeakScan is a desktop tool for the chemistry lab. You give it a photo or scan of a printed spectrum; it finds the plot frame, reads the axis labels, calibrates both axes, traces the curve and finds and labels the peaks. It also reads JCAMP-DX and CSV files directly, and parses all 2,086 Chemotion JCAMP files.

The interesting part is the measurement. Accuracy is scored on a training set and on a sealed held-out set that the builder agents never see, across tens of thousands of generated sheets. Every result carries its calibration and its warnings, and the tool refuses to guess when an axis can't be read.
