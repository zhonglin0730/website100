const link = document.querySelector('#open-picks');
link.hash = 'shortlist=' + link.dataset.picks;
link.hidden = false;
