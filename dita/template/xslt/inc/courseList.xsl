<?xml version="1.0" encoding="UTF-8"?>
<!--
    The list of course pages, for the course list down the left of every page.

    Writes a hidden #qd-course span into every page: one child span for each
    page the course's contents pages link to, in their order, with its number
    of quiz questions, analysis fields and grams. The layout's script
    (course-map/layout.js) draws the course list, the class table and the
    next and previous links from it. Nothing has to run after the publish.

    A contents page is a topic holding links with the output class quizPageBtn,
    the same links the quiz script gives progress badges. Its enterBtn links
    are listed too, so pages with nothing to answer keep their place. With no
    contents page, every topic with a quiz, an analysis table or a gram is
    listed, in the order the map reaches them.

    The topics are found as quizQuestionTotal.xsl finds them; see its header.
    data-qd-source on the span says how, for diagnosing an empty list.
-->
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:xs="http://www.w3.org/2001/XMLSchema"
    xmlns:qd="http://deepbluec.com/ns/sonar-quiz"
    xmlns="http://www.w3.org/1999/xhtml"
    exclude-result-prefixes="#all" version="2.0">

    <!-- Whether an element carries an output class -->
    <xsl:function name="qd:has-class" as="xs:boolean">
        <xsl:param name="e" as="element()"/>
        <xsl:param name="name" as="xs:string"/>
        <xsl:sequence select="tokenize(string($e/@outputclass), '\s+') = $name"/>
    </xsl:function>

    <!-- The map to start from: the one found, or the job file's input map -->
    <xsl:variable name="qd:map-uri" as="xs:string" select="
        if (empty($qd:map)) then ''
        else if ($qd:map[1] != 'job') then $qd:map[2]
        else string((for $f in doc($qd:map[2])//*[local-name() = 'file'][@input = 'true'][@uri]
            return resolve-uri($f/@uri, base-uri($f)), '')[1])"/>

    <!-- Published pages' paths are relative to the map's folder -->
    <xsl:variable name="qd:map-folder" as="xs:string" select="string(if ($qd:map-uri = '') then '' else resolve-uri('.', $qd:map-uri))"/>

    <!-- Every topic, in the order the map reaches it -->
    <xsl:variable name="qd:ordered-uris" as="xs:string*">
        <xsl:variable name="reached" as="xs:string*" select="
            if ($qd:map-uri != '' and doc-available($qd:map-uri))
            then qd:reachable(qd:linked-uris(doc($qd:map-uri)), ()) else ()"/>
        <xsl:sequence select="$reached, $qd:topic-uris[not(. = $reached)]"/>
    </xsl:variable>

    <xsl:variable name="qd:contents-uris" as="xs:string*" select="
        for $uri in $qd:ordered-uris
        return if (doc-available($uri)
            and exists(doc($uri)//*[qd:is(., 'topic/xref')][qd:has-class(., 'quizPageBtn')])) then $uri else ()"/>

    <xsl:variable name="qd:course-uris" as="xs:string*">
        <xsl:variable name="linked" as="xs:string*" select="
            for $uri in $qd:contents-uris,
                $ref in doc($uri)//*[qd:is(., 'topic/xref')][@href]
                    [qd:has-class(., 'quizPageBtn') or qd:has-class(., 'enterBtn')]
                    [not(@scope = ('external', 'peer'))]
            return string(resolve-uri(substring-before(concat($ref/@href, '#'), '#'), base-uri($ref)))"/>
        <xsl:variable name="working" as="xs:string*" select="
            for $uri in $qd:ordered-uris
            return if (doc-available($uri) and exists(doc($uri)//*
                [qd:has-class(., 'qd-quiz') or qd:has-class(., 'qd-analysis') or qd:has-class(., 'gram-config')]))
                then $uri else ()"/>
        <xsl:variable name="chosen" as="xs:string*" select="if (exists($linked)) then $linked else $working"/>
        <xsl:sequence select="
            for $i in 1 to count($chosen)
            return if (doc-available($chosen[$i]) and not($chosen[$i] = $qd:contents-uris)
                and not($chosen[$i] = subsequence($chosen, 1, $i - 1))) then $chosen[$i] else ()"/>
    </xsl:variable>

    <!-- Where a topic is published, relative to the publication's root -->
    <xsl:function name="qd:page-href" as="xs:string">
        <xsl:param name="uri" as="xs:string"/>
        <xsl:sequence select="replace(
            if (starts-with($uri, $qd:map-folder)) then substring($uri, string-length($qd:map-folder) + 1) else $uri,
            '\.(dita|xml)$', '.html', 'i')"/>
    </xsl:function>

    <xsl:template name="qd:course-list">
        <span id="qd-course" style="display:none;" data-qd-source="{($qd:map[1], 'none')[1]}">
            <xsl:if test="exists($qd:contents-uris)">
                <xsl:attribute name="data-contents" select="qd:page-href($qd:contents-uris[1])"/>
            </xsl:if>
            <xsl:for-each select="$qd:course-uris">
                <xsl:variable name="topic" select="doc(.)"/>
                <xsl:variable name="analysis" select="($topic//*[qd:is(., 'topic/simpletable')]
                    [qd:has-class(., 'qd-analysis')])[1]"/>
                <span data-href="{qd:page-href(.)}"
                    data-questions="{qd:count-quiz-rows($topic)}"
                    data-cells="{count($analysis//*[qd:has-class(., 'interactive')])}"
                    data-grams="{count($topic//*[qd:has-class(., 'gram-config')])}">
                    <xsl:value-of select="normalize-space(string(($topic//*[qd:is(., 'topic/title')])[1]))"/>
                </span>
            </xsl:for-each>
        </span>
    </xsl:template>

</xsl:stylesheet>
