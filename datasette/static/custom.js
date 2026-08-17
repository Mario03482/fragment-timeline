// Color rows based on event_type column - works with Datasette's table structure
(function() {
  const colors = {
    'mint/auction_started': '#666',
    'bid_accepted': '#ffbf00',
    'sale_completed': '#00e676',
    'auction_completed': '#69f0ae',
    'auction_buy_now_completed': '#b9f6ca',
    'standard_nft_transfer': '#448aff',
    'auction_started': '#b388ff',
    'listed_fixed_price': '#ff6d00',
    'listed_auction': '#ff1744',
  };

  function colorize() {
    // Find column indexes from header
    var headers = document.querySelectorAll('table thead th');
    var eventIdx = -1;
    var txIdx = -1;
    var numberIdx = -1;
    var urlIdx = -1;
    var nftIdx = -1;
    headers.forEach(function(th, i) {
      var text = th.textContent.trim();
      if (text.indexOf('event_type') !== -1) eventIdx = i;
      if (text.indexOf('tx_hash') !== -1) txIdx = i;
      if (text === 'number' || text.indexOf('number') === 0) numberIdx = i;
      if (text.indexOf('fragment_url') !== -1) urlIdx = i;
      if (text.indexOf('nft_address') !== -1) nftIdx = i;
    });

    // Hide fragment_url column
    if (urlIdx !== -1) {
      headers[urlIdx].style.display = 'none';
      document.querySelectorAll('table tbody tr').forEach(function(tr) {
        var cells = tr.querySelectorAll('td');
        if (cells[urlIdx]) cells[urlIdx].style.display = 'none';
      });
    }

    // Hide Link and rowid columns
    headers.forEach(function(th, i) {
      var text = th.textContent.trim();
      if (text === 'Link' || text.indexOf('rowid') !== -1) {
        th.style.display = 'none';
        document.querySelectorAll('table tbody tr').forEach(function(tr) {
          var cells = tr.querySelectorAll('td');
          if (cells[i]) cells[i].style.display = 'none';
        });
      }
    });

    document.querySelectorAll('table tbody tr').forEach(function(tr) {
      var cells = tr.querySelectorAll('td');
      
      // Color event_type
      if (eventIdx !== -1 && cells[eventIdx]) {
        var text = cells[eventIdx].textContent.trim();
        var color = colors[text];
        if (color) {
          cells[eventIdx].style.color = color;
          cells[eventIdx].style.fontWeight = '600';
        }
      }

      // Make number clickable to fragment with formatted display
      if (numberIdx !== -1 && cells[numberIdx]) {
        var num = cells[numberIdx].textContent.trim();
        if (num && num.match(/^\d+$/)) {
          // Format: +888 XXXX XXXX
          var digits = num.replace(/^888/, '');
          var formatted;
          if (digits.length <= 4) {
            formatted = '+888 ' + digits;
          } else {
            formatted = '+888 ' + digits.slice(0, 4) + ' ' + digits.slice(4);
          }
          var link = document.createElement('a');
          link.href = 'https://fragment.com/number/' + num;
          link.target = '_blank';
          link.textContent = formatted;
          link.style.color = '#0969da';
          link.style.textDecoration = 'none';
          cells[numberIdx].textContent = '';
          cells[numberIdx].appendChild(link);
        }
      }

      // Make tx_hash clickable to tonviewer
      if (txIdx !== -1 && cells[txIdx]) {
        var hash = cells[txIdx].textContent.trim();
        if (hash && hash.length > 5) {
          try {
            var raw = atob(hash.replace(/-/g, '+').replace(/_/g, '/'));
            var hex = '';
            for (var j = 0; j < raw.length; j++) {
              hex += ('0' + raw.charCodeAt(j).toString(16)).slice(-2);
            }
            var link = document.createElement('a');
            link.href = 'https://tonviewer.com/transaction/' + hex;
            link.target = '_blank';
            link.textContent = hash;
            link.style.color = '#0969da';
            cells[txIdx].textContent = '';
            cells[txIdx].appendChild(link);
          } catch(e) {}
        }
      }

      // Make nft_address clickable to tonviewer
      if (nftIdx !== -1 && cells[nftIdx]) {
        var nft = cells[nftIdx].textContent.trim();
        if (nft && nft.length > 10) {
          var nftLink = document.createElement('a');
          nftLink.href = 'https://tonviewer.com/' + nft;
          nftLink.target = '_blank';
          nftLink.textContent = nft;
          nftLink.style.color = '#0969da';
          cells[nftIdx].textContent = '';
          cells[nftIdx].appendChild(nftLink);
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', colorize);
  } else {
    colorize();
  }
})();
