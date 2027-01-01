<?php
if (!isset($weekly)) { http_response_code(404); exit; }
header('Cache-Control: public, max-age=300');
$seed = __DIR__.'/latest/uploads.json';
$cache = sys_get_temp_dir().'/epic-'.hash('sha256', __DIR__.filemtime($seed)).'.json';
$rows = json_decode(file_get_contents(is_file($cache) ? $cache : $seed), true);
$lock = @fopen($cache.'.lock','c');
if ($lock && flock($lock, LOCK_EX|LOCK_NB)) {
    if ((!is_file($cache) || time()-filemtime($cache)>900) && function_exists('curl_multi_init') && function_exists('simplexml_load_string')) {
        $multi = curl_multi_init();
        $requests = [];
        curl_multi_setopt($multi, CURLMOPT_MAX_TOTAL_CONNECTIONS, 8);
        $updated = 0;
        foreach (array_keys($rows) as $id) {
            if (!preg_match('/^UC[\w-]{22}$/D',$id)) continue;
            $ch = curl_init('https://www.youtube.com/feeds/videos.xml?channel_id='.$id);
            curl_setopt_array($ch,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>12,CURLOPT_CONNECTTIMEOUT=>3,CURLOPT_USERAGENT=>'EpicPodcastDirectory/1.0']);
            $requests[$id]=$ch;
            curl_multi_add_handle($multi,$ch);
        }
        do {
            $status = curl_multi_exec($multi,$running);
            if ($running) curl_multi_select($multi,0.3);
        } while ($running && $status===CURLM_OK);
        foreach ($requests as $id=>$ch) {
            $xml = @simplexml_load_string((string)curl_multi_getcontent($ch),'SimpleXMLElement',LIBXML_NONET);
            curl_multi_remove_handle($multi,$ch);
            if (!$xml) continue;
            $videos=[];
            foreach ($xml->entry as $entry) {
                $vid=(string)$entry->children('yt',true)->videoId;
                if (!preg_match('/^[\w-]{11}$/D',$vid) || strpos((string)$entry->link['href'],'/shorts/')!==false) continue;
                $stats=$entry->xpath('.//media:statistics');
                $videos[]=['id'=>$vid,'channel'=>(string)$xml->title,'title'=>(string)$entry->title,
                    'date'=>(string)$entry->published,'views'=>isset($stats[0]['views'])?(int)$stats[0]['views']:null];
            }
            if ($videos) {
                // Preserve uploads displaced by newer entries. Fresh stats win.
                $history = array_column($videos, null, 'id');
                foreach ($rows[$id] as $old) {
                    if (strtotime($old['date']) >= time()-30*86400 && !isset($history[$old['id']])) {
                        $history[$old['id']] = $old;
                    }
                }
                $rows[$id]=array_values($history);
                $updated++;
            }
        }
        curl_multi_close($multi);
        if ($updated && file_put_contents($cache.'.tmp',json_encode($rows))) rename($cache.'.tmp',$cache);
    }
    flock($lock,LOCK_UN);
}
header("X-Feed-Updated: ".gmdate("c",filemtime(is_file($cache)?$cache:$seed)));
if (isset($updated)) header("X-Feed-Channels: ".$updated);
$videos=[];
foreach ($rows as $channel) foreach ($channel as $v) {
    $age=time()-strtotime($v['date']);
    if ($age>=0 && $age<86400*(($weekly && empty($month))?7:30) && (!$weekly || $v['views']!==null)) $videos[$v['id']]=$v;
}
$key=$weekly?'views':'date';
usort($videos,fn($a,$b)=>$b[$key]<=>$a[$key]);
function esc($s){return htmlspecialchars($s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
ob_start();
foreach ($videos as $i=>$v):
    $title=esc($v['title']); $id=esc($v['id']); ?>
<article<?= $i>=6?' hidden':'' ?>>
<button type="button" class="work-video-trigger" data-youtube-id="<?= $id ?>" data-video-title="<?= $title ?>" aria-label="Play <?= $title ?>">
<img loading="lazy" src="https://i.ytimg.com/vi/<?= $id ?>/hqdefault.jpg" alt="">
<?php if ($v['views']!==null): ?><span class="view-total"><?= number_format($v['views']) ?> views</span><?php endif ?>
<span class="work-video-play" aria-hidden="true"></span></button>
<h2><?= esc($v['channel']) ?></h2><a href="https://www.youtube.com/watch?v=<?= $id ?>"><?= $title ?></a>
<time><?= esc(substr($v['date'],0,10)) ?></time></article>
<?php endforeach;
$cards=ob_get_clean();
$slug=!empty($month)?'month':($weekly?'most-viewed':'latest');
$name=!empty($month)?'Most viewed in 30 days':($weekly?'Most viewed this week':'Latest podcast videos');
$desc=!empty($month)?'Last recorded YouTube views on uploads published in the past 30 days.':($weekly?'YouTube views on uploads from the past seven days across directory channels.':'Recent YouTube uploads from channels in the podcast directory.');
$page=file_get_contents(__DIR__.'/index.html');
$page=preg_replace('/<title>.*?<\/title>/',"<title>$name | Epic Podcast Directory</title>",$page);
$page=preg_replace('/<meta name="description"[^>]+>/', '<meta name="description" content="'.$desc.'">',$page);
$page=str_replace(['https://epicpodcast.show/directory/','class="wrap library"','<h1>Podcast directory</h1>','Search Shows and Guests','six shows','No matching shows.'],
["https://epicpodcast.show/directory/$slug/",'class="wrap library uploads"','<a href="/directory/">Podcast directory</a>'."<h1>$name</h1><p>$desc</p>",'Search channels and titles','six videos','No matching videos.'],$page);
$start=strpos($page,'<article>');
echo substr($page,0,$start).$cards.substr($page,strrpos($page,'</article>')+10);
