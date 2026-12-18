<?xml version="1.0" encoding="UTF-8"?>
<!--
    Publication question total (SRD 013 SCO-05).

    Counts the body rows of every qd-quiz simple table in the topics the map
    references, during the Oxygen publish, so no step is needed afterwards.
    customHeader.xsl writes the result into the hidden #qd-question-total span,
    and the student panel then reads "12 of 40 answered".

    Finding the topics. The first Oxygen 28.1 publish (Dec 2026) showed that
    the page stage is not given the DITA-OT input.map.url parameter, and that
    the map's own topicrefs are not enough anyway: quiz pages are usually
    reached by xref from a home page, not listed in the map. So the topics
    are found the first way that works, in this order:

      job       the DITA-OT job file, dita.temp.dir/.job.xml, which lists
                every topic the publish processes, however it was reached;
      param     the input.map.url stylesheet parameter (DITA-OT, if given);
      property  input.map.url read as a build property;
      temp      the preprocessed map, dita.temp.dir + user.input.file;
      source    the source map the author published, args.input.

    Build properties are read through oxyf:getParameter, which can read every
    Ant property of the build, not just the template's own. From a map, topics
    are followed through topicrefs and on through local xrefs and links.

    Preprocessed files carry DITA @class attributes; source files (validated
    against XSD, not DTD) do not, so elements are matched by @class or, when
    there is no @class, by element name.

    customHeader.xsl writes which way was used into the span's data-qd-source
    attribute (job, param, property, temp, source or none), so a publish that
    still finds nothing can be diagnosed from its output.

    The qd-question-total scenario parameter, when set to a number, overrides
    the count (data-qd-source="manual").
-->
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:xs="http://www.w3.org/2001/XMLSchema"
    xmlns:oxyf="http://www.oxygenxml.com/functions"
    xmlns:qd="http://deepbluec.com/ns/sonar-quiz"
    exclude-result-prefixes="#all" version="2.0">

    <!-- URL of the (preprocessed) map; supplied by DITA-OT where available -->
    <xsl:param name="input.map.url" select="''"/>

    <!-- A build property as trimmed text; empty when it is not set -->
    <xsl:function name="qd:property" as="xs:string">
        <xsl:param name="name" as="xs:string"/>
        <xsl:sequence select="normalize-space(string(oxyf:getParameter($name)))"/>
    </xsl:function>

    <!-- A file path (Windows or POSIX) or URL, as a URL; empty stays empty -->
    <xsl:function name="qd:to-url" as="xs:string">
        <xsl:param name="path" as="xs:string"/>
        <xsl:variable name="slashed" select="translate($path, '\', '/')"/>
        <xsl:sequence select="
            if ($path = '') then ''
            else if (matches($path, '^file:', 'i')) then iri-to-uri($slashed)
            else if (matches($slashed, '^[A-Za-z]:/')) then iri-to-uri(concat('file:///', $slashed))
            else if (starts-with($slashed, '/')) then iri-to-uri(concat('file://', $slashed))
            else ''"/>
    </xsl:function>

    <!-- dir + relative file, as a URL; empty if either is missing -->
    <xsl:function name="qd:join-url" as="xs:string">
        <xsl:param name="dir" as="xs:string"/>
        <xsl:param name="file" as="xs:string"/>
        <xsl:variable name="base" select="qd:to-url($dir)"/>
        <xsl:sequence select="
            if ($base = '' or $file = '') then ''
            else if (matches($file, '^file:', 'i') or matches(translate($file, '\', '/'), '^([A-Za-z]:)?/'))
                then qd:to-url($file)
            else concat($base, if (ends-with($base, '/')) then '' else '/', iri-to-uri(translate($file, '\', '/')))"/>
    </xsl:function>

    <!-- Is this element of the given DITA class (or, unclassed, of that name)? -->
    <xsl:function name="qd:is" as="xs:boolean">
        <xsl:param name="e" as="element()"/>
        <xsl:param name="class" as="xs:string"/>
        <xsl:sequence select="
            if ($e/@class) then contains($e/@class, concat(' ', $class, ' '))
            else local-name($e) = substring-after($class, '/')"/>
    </xsl:function>

    <!-- Quiz rows in one topic document -->
    <xsl:function name="qd:count-quiz-rows" as="xs:integer">
        <xsl:param name="doc" as="document-node()"/>
        <xsl:sequence select="count($doc//*[qd:is(., 'topic/simpletable')]
            [tokenize(string(@outputclass), '\s+') = 'qd-quiz']
            /*[qd:is(., 'topic/strow')])"/>
    </xsl:function>

    <!-- Local DITA files a document links to, as absolute URIs -->
    <xsl:function name="qd:linked-uris" as="xs:string*">
        <xsl:param name="doc" as="document-node()"/>
        <xsl:sequence select="distinct-values(
            for $ref in $doc//*[@href]
                [if (@class) then contains(@class, ' map/topicref ')
                    or contains(@class, ' topic/xref ') or contains(@class, ' topic/link ')
                 else not(ancestor::*[local-name() = 'topicmeta'])]
                [not(@scope = ('external', 'peer'))]
                [if (@format) then @format = 'dita'
                 else matches(substring-before(concat(@href, '#'), '#'), '\.(dita|xml)$', 'i')]
                [not(@processing-role = 'resource-only')]
                [not(starts-with(@href, '#'))]
            return string(resolve-uri(substring-before(concat($ref/@href, '#'), '#'), base-uri($ref))))"/>
    </xsl:function>

    <!-- Every topic reachable from the given URIs, each once -->
    <xsl:function name="qd:reachable" as="xs:string*">
        <xsl:param name="todo" as="xs:string*"/>
        <xsl:param name="seen" as="xs:string*"/>
        <xsl:variable name="next" select="$todo[1]"/>
        <xsl:sequence select="
            if (empty($todo)) then $seen
            else if ($next = $seen or not(doc-available($next))) then qd:reachable(subsequence($todo, 2), $seen)
            else qd:reachable((subsequence($todo, 2), qd:linked-uris(doc($next))), ($seen, $next))"/>
    </xsl:function>

    <!-- Topics listed in a DITA-OT job file -->
    <xsl:function name="qd:job-uris" as="xs:string*">
        <xsl:param name="job" as="document-node()"/>
        <xsl:sequence select="distinct-values(
            for $f in $job//*[local-name() = 'file'][@format = 'dita'][@uri]
                [not(@resource-only = 'true')]
            return string(resolve-uri($f/@uri, base-uri($job))))"/>
    </xsl:function>

    <!-- Where the topics were found: ('job'|'param'|'property'|'temp'|'source', url) -->
    <xsl:variable name="qd:map" as="xs:string*">
        <xsl:variable name="candidates" as="xs:string*" select="
            'job', qd:join-url(qd:property('dita.temp.dir'), '.job.xml'),
            'param', normalize-space(string($input.map.url)),
            'property', qd:to-url(qd:property('input.map.url')),
            'temp', qd:join-url(qd:property('dita.temp.dir'), qd:property('user.input.file')),
            'source', qd:to-url(qd:property('args.input'))"/>
        <xsl:variable name="found" as="xs:integer*" select="
            for $i in 1 to count($candidates) idiv 2
            return if ($candidates[2 * $i] != '' and doc-available($candidates[2 * $i])) then $i else ()"/>
        <xsl:sequence select="if (exists($found))
            then ($candidates[2 * $found[1] - 1], $candidates[2 * $found[1]])
            else ()"/>
    </xsl:variable>

    <!-- Topic URIs to count -->
    <xsl:variable name="qd:topic-uris" as="xs:string*" select="
        if (empty($qd:map)) then ()
        else if ($qd:map[1] = 'job') then qd:job-uris(doc($qd:map[2]))
        else qd:reachable(qd:linked-uris(doc($qd:map[2])), ())"/>

    <!-- How the total below was arrived at: manual, job, param, property, temp, source or none -->
    <xsl:variable name="qd:question-total-source" as="xs:string" select="
        if (matches(qd:property('qd-question-total'), '^[0-9]+$')) then 'manual'
        else if (exists($qd:map)) then $qd:map[1]
        else 'none'"/>

    <!-- Total as text, or empty when it cannot be determined -->
    <xsl:variable name="qd:question-total" as="xs:string">
        <xsl:choose>
            <xsl:when test="$qd:question-total-source = 'manual'">
                <xsl:sequence select="qd:property('qd-question-total')"/>
            </xsl:when>
            <xsl:when test="exists($qd:map)">
                <xsl:variable name="count" select="sum(
                    for $uri in $qd:topic-uris
                    return if (doc-available($uri)) then qd:count-quiz-rows(doc($uri)) else 0)"/>
                <xsl:sequence select="if ($count gt 0) then string($count) else ''"/>
            </xsl:when>
            <xsl:otherwise>
                <xsl:sequence select="''"/>
            </xsl:otherwise>
        </xsl:choose>
    </xsl:variable>

</xsl:stylesheet>
